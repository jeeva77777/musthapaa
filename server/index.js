import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { initDatabase, getSupabase, getDbStatus } from './db.js';
import {
  getSmtpStatus,
  verifySmtpConnection,
  sendEmailOtp,
  sendPetitionConfirmationEmail,
  sendAdminPetitionNotificationEmail,
  hashOtp,
  generateOtp,
  generateVerificationToken,
  timingSafeVerify,
  maskEmail,
  RESEND_COOLDOWN_SECONDS
} from './emailService.js';
import {
  sendOtpSms,
  getSmsProviderInfo
} from './smsService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json({ limit: '40mb' }));
app.use(express.urlencoded({ extended: true, limit: '40mb' }));
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Invalid JSON request payload.' });
  }
  next(err);
});
app.use(cors({ origin: true, credentials: true }));

// Rate Limiters to protect against abuse and spam
const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { success: false, message: 'Too many OTP requests from this network. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { success: false, message: 'Too many verification attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

const petitionActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 35,
  message: { success: false, message: 'Too many requests. Please wait a moment and try again.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Helper: validate email address format
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function sanitizeEmail(email) {
  return (email || '').trim().toLowerCase();
}

// Helper: validate Indian 10-digit mobile number
function isValidIndianMobile(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const digits = phone.replace(/\D/g, '');
  const tenDigits = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(tenDigits);
}

function sanitizePhone(phone) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}

// Helper: sanitize and extract canonical petition reference number
function sanitizeReferenceNo(ref) {
  if (!ref || typeof ref !== 'string') return null;
  const trimmed = ref.trim().toUpperCase();
  const match = trimmed.match(/(?:VMS|CTR)-\d{4}-\d{6}/i);
  return match ? match[0].toUpperCase() : trimmed;
}

// ---------------- API ROUTES ---------------- //

/**
 * Health check endpoint: Reports database, Gmail SMTP, and SMS provider status
 */
app.get('/api/health', (req, res) => {
  const dbStatus = getDbStatus();
  const smtpInfo = getSmtpStatus();
  const smsInfo = getSmsProviderInfo();
  res.json({
    status: dbStatus.connected ? 'healthy' : 'degraded',
    service: 'V.M.S. Mustafa Citizen Portal Backend',
    database: {
      provider: dbStatus.provider,
      connected: dbStatus.connected,
      host: dbStatus.host,
      database: dbStatus.database,
      error: dbStatus.error
    },
    smtp: smtpInfo,
    sms: smsInfo
  });
});

// ---------------- SUPABASE QUERY HELPERS ---------------- //

function assertNoDbError(error, context) {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

async function findActiveOtpRecord(supabase, { email, phone, purpose }) {
  const nowIso = new Date().toISOString();
  const baseColumns = 'id, otp_hash, attempts, max_attempts, reference_no, email, phone, created_at, expires_at';

  if (email) {
    const { data, error } = await supabase
      .from('otp_verifications')
      .select(baseColumns)
      .eq('email', email)
      .eq('purpose', purpose)
      .eq('is_verified', false)
      .gt('expires_at', nowIso)
      .order('id', { ascending: false })
      .limit(1);
    assertNoDbError(error, 'Failed to query active OTP by email');
    if (data && data.length > 0) return data[0];
  }

  if (phone) {
    const { data, error } = await supabase
      .from('otp_verifications')
      .select(baseColumns)
      .eq('phone', phone)
      .eq('purpose', purpose)
      .eq('is_verified', false)
      .gt('expires_at', nowIso)
      .order('id', { ascending: false })
      .limit(1);
    assertNoDbError(error, 'Failed to query active OTP by phone');
    if (data && data.length > 0) return data[0];
  }

  return null;
}

async function verifyOtpSessionToken(supabase, { verificationToken, email, phone, purposes, maxAgeMinutes }) {
  const { data, error } = await supabase
    .from('otp_verifications')
    .select('id, email, phone, purpose, is_verified, created_at')
    .eq('verification_token', verificationToken)
    .eq('is_verified', true)
    .in('purpose', purposes)
    .order('id', { ascending: false })
    .limit(5);

  assertNoDbError(error, 'Failed to verify OTP session token');
  const nowMs = Date.now();

  return (data || []).find((record) => {
    const matchesEmail = email && record.email && record.email.toLowerCase() === email.toLowerCase();
    const matchesPhone = phone && record.phone && record.phone === phone;
    if (!matchesEmail && !matchesPhone) return false;
    const ageMinutes = (nowMs - new Date(record.created_at).getTime()) / 60000;
    return ageMinutes <= maxAgeMinutes;
  }) || null;
}

async function findPetitionByRefAndIdentity(supabase, { referenceNo, email, phone, selectColumns }) {
  const { data, error } = await supabase
    .from('petitions')
    .select(selectColumns)
    .ilike('reference_no', referenceNo)
    .limit(10);

  assertNoDbError(error, 'Failed to query petition by reference number');

  return (data || []).find((row) => {
    const petitioner = row.petitioners || {};
    if (email) {
      const target = email.toLowerCase();
      return (row.email || '').toLowerCase() === target || (petitioner.email || '').toLowerCase() === target;
    }
    if (phone) {
      return row.phone === phone || petitioner.phone === phone;
    }
    return true;
  }) || null;
}

async function upsertPetitioner(supabase, { email, phone, name, constituency }) {
  let existing = null;

  if (email) {
    const { data, error } = await supabase
      .from('petitioners')
      .select('id, email, phone')
      .ilike('email', email)
      .limit(1);
    assertNoDbError(error, 'Failed to look up petitioner by email');
    if (data && data.length > 0) existing = data[0];
  }

  if (!existing && phone) {
    const { data, error } = await supabase
      .from('petitioners')
      .select('id, email, phone')
      .eq('phone', phone)
      .limit(1);
    assertNoDbError(error, 'Failed to look up petitioner by phone');
    if (data && data.length > 0) existing = data[0];
  }

  if (existing) {
    const { error } = await supabase
      .from('petitioners')
      .update({
        name,
        email: email || existing.email,
        phone: phone || existing.phone,
        constituency,
        updated_at: new Date().toISOString()
      })
      .eq('id', existing.id);
    assertNoDbError(error, 'Failed to update petitioner');
    return existing.id;
  }

  const { data: inserted, error } = await supabase
    .from('petitioners')
    .insert({
      email: email || null,
      phone: phone || null,
      name,
      constituency
    })
    .select('id')
    .single();
  assertNoDbError(error, 'Failed to create petitioner');
  return inserted.id;
}

/**
 * Diagnostic Endpoint: Re-initializes and tests Gmail SMTP connection and authentication
 * Never exposes the password.
 */
app.get('/api/smtp/verify', async (req, res) => {
  try {
    const result = await verifySmtpConnection(true);
    res.status(result.success ? 200 : 401).json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Send OTP: Generates secure 6-digit OTP and delivers via free Gmail SMTP
 * (or SMS fallback if mobile number requested)
 */
app.post('/api/otp/send', otpSendLimiter, async (req, res) => {
  try {
    const { email, phone, purpose, referenceNo } = req.body;

    const cleanEmail = sanitizeEmail(email);
    const cleanPhone = sanitizePhone(phone);

    // Purpose validation: 'login', 'submit_petition', 'track_petition'
    if (!['login', 'submit_petition', 'track_petition'].includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification purpose.'
      });
    }

    // Require either email or phone
    if (!cleanEmail && !cleanPhone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (cleanEmail && !isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address (e.g., yourname@gmail.com).'
      });
    }

    if (cleanPhone && !isValidIndianMobile(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit Indian mobile number.'
      });
    }

    const supabase = await getSupabase();

    // If purpose is tracking, verify that a petition matching referenceNo and identity exists first
    const cleanRef = sanitizeReferenceNo(referenceNo);
    if (purpose === 'track_petition') {
      if (!cleanRef || cleanRef.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Petition reference number is required for tracking.'
        });
      }

      const matchingPetition = await findPetitionByRefAndIdentity(supabase, {
        referenceNo: cleanRef,
        email: cleanEmail,
        phone: cleanPhone,
        selectColumns: 'id, reference_no, email, phone, petitioners(email, phone)'
      });

      if (!matchingPetition) {
        return res.status(404).json({
          success: false,
          message: cleanEmail
            ? `No petition found for reference number "${cleanRef}" registered to email "${cleanEmail}".`
            : `No petition found for reference number "${cleanRef}".`
        });
      }
    }

    // Check for resend cooldown (60 seconds)
    const recentOtp = await findActiveOtpRecord(supabase, {
      email: cleanEmail,
      phone: cleanPhone,
      purpose
    });

    if (recentOtp && recentOtp.created_at) {
      const elapsedSeconds = Math.floor((Date.now() - new Date(recentOtp.created_at).getTime()) / 1000);
      if (elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
        const waitTime = RESEND_COOLDOWN_SECONDS - elapsedSeconds;
        return res.status(429).json({
          success: false,
          message: `Please wait ${waitTime} seconds before requesting a new OTP.`,
          remainingSeconds: waitTime
        });
      }
    }

    // Generate cryptographically secure 6-digit OTP
    const otp = generateOtp();
    const identifier = cleanEmail || cleanPhone;
    const otpHash = hashOtp(identifier, otp);

    // Dispatch delivery FIRST: strictly do not mark or store OTP as sent if delivery fails!
    let deliveryMessage = '';
    let deliveryChannel = 'email';

    if (cleanEmail) {
      // Send real email via Gmail SMTP (or Resend API if configured)
      await sendEmailOtp({
        email: cleanEmail,
        otp,
        purpose,
        referenceNo: cleanRef
      });
      deliveryMessage = `A 6-digit verification code has been sent to ${maskEmail(cleanEmail)}.`;
      deliveryChannel = 'email';
    } else {
      // SMS delivery fallback
      await sendOtpSms(cleanPhone, otp, purpose);
      deliveryMessage = `Verification code sent to +91 ******${cleanPhone.slice(-4)}.`;
      deliveryChannel = 'sms';
    }

    // Save to Supabase database only after the message is accepted by the SMTP/SMS provider
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    const { error: insertOtpError } = await supabase.from('otp_verifications').insert({
      email: cleanEmail || null,
      phone: cleanPhone || null,
      otp_hash: otpHash,
      purpose,
      reference_no: cleanRef || null,
      expires_at: expiresAt
    });
    assertNoDbError(insertOtpError, 'Failed to store OTP record');

    return res.json({
      success: true,
      message: deliveryMessage,
      cooldownSeconds: RESEND_COOLDOWN_SECONDS,
      channel: deliveryChannel,
      destination: cleanEmail ? maskEmail(cleanEmail) : `+91 ******${cleanPhone.slice(-4)}`
    });
  } catch (error) {
    console.error('[Send OTP Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to send verification code. Please check configuration.'
    });
  }
});

/**
 * Verify OTP: Validates OTP against stored HMAC-SHA256 hash using timing-safe comparison
 */
app.post('/api/otp/verify', otpVerifyLimiter, async (req, res) => {
  try {
    const { email, phone, otp, purpose } = req.body;

    const cleanEmail = sanitizeEmail(email);
    const cleanPhone = sanitizePhone(phone);

    if (!cleanEmail && !cleanPhone) {
      return res.status(400).json({ success: false, message: 'Email address or mobile number is required.' });
    }

    if (!otp || typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit verification code.' });
    }

    const cleanOtp = otp.trim();
    const supabase = await getSupabase();
    const identifier = cleanEmail || cleanPhone;

    // Query latest active unverified OTP for this identifier and purpose
    const record = await findActiveOtpRecord(supabase, {
      email: cleanEmail,
      phone: cleanPhone,
      purpose
    });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'No active verification code found or code has expired (valid for 5 minutes). Please request a new OTP.'
      });
    }

    // Check if maximum verification attempts reached
    if (record.attempts >= record.max_attempts) {
      return res.status(429).json({
        success: false,
        message: 'Maximum verification attempts exceeded. Please request a new OTP.'
      });
    }

    // Verify hash with timing-safe comparison
    const submittedHash = hashOtp(identifier, cleanOtp);
    const isMatch = timingSafeVerify(submittedHash, record.otp_hash);

    if (!isMatch) {
      const remainingAttempts = record.max_attempts - (record.attempts + 1);
      const { error: attemptError } = await supabase
        .from('otp_verifications')
        .update({ attempts: record.attempts + 1 })
        .eq('id', record.id);
      assertNoDbError(attemptError, 'Failed to update OTP attempts');

      return res.status(400).json({
        success: false,
        message: remainingAttempts > 0
          ? `Incorrect verification code. ${remainingAttempts} attempt(s) remaining.`
          : 'Incorrect code. Maximum verification attempts exceeded. Please request a new OTP.'
      });
    }

    // Success: Generate cryptographically secure single-use verification token
    const verificationToken = generateVerificationToken();
    const { error: verifyUpdateError } = await supabase
      .from('otp_verifications')
      .update({
        is_verified: true,
        verification_token: verificationToken,
        attempts: record.attempts + 1
      })
      .eq('id', record.id);
    assertNoDbError(verifyUpdateError, 'Failed to mark OTP verified');

    return res.json({
      success: true,
      message: cleanEmail ? 'Email verified successfully.' : 'Mobile number verified successfully.',
      verificationToken,
      email: record.email || cleanEmail,
      phone: record.phone || cleanPhone
    });
  } catch (error) {
    console.error('[Verify OTP Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Verification failed. Please try again.'
    });
  }
});

/**
 * Submit Petition: Saves petition details to Supabase (mustafa_database) only after successful OTP verification
 */
app.post('/api/petitions/submit', petitionActionLimiter, async (req, res) => {
  try {
    const { verificationToken, email, phone, name, constituency, subject, details, category, department, attachment, voiceAttachment } = req.body;

    if (!verificationToken || typeof verificationToken !== 'string') {
      return res.status(401).json({
        success: false,
        message: 'Verification required. Please complete OTP verification before submitting a petition.'
      });
    }

    const cleanEmail = sanitizeEmail(email);
    const cleanPhone = sanitizePhone(phone);

    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (!cleanPhone || !isValidIndianMobile(cleanPhone)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit Indian mobile number.' });
    }

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Please provide the petitioner name.' });
    }

    if (!subject || subject.trim().length < 3 || subject.trim().length > 150) {
      return res.status(400).json({ success: false, message: 'Petition subject must be between 3 and 150 characters.' });
    }

    if (!details || details.trim().length < 10 || details.trim().length > 2000) {
      return res.status(400).json({ success: false, message: 'Petition details must be between 10 and 2000 characters.' });
    }

    const supabase = await getSupabase();

    // Verify token validity (must be for submit_petition or login, verified, and under 15 minutes old)
    const tokenRecord = await verifyOtpSessionToken(supabase, {
      verificationToken,
      email: cleanEmail,
      phone: cleanPhone,
      purposes: ['submit_petition', 'login'],
      maxAgeMinutes: 15
    });

    if (!tokenRecord) {
      return res.status(403).json({
        success: false,
        message: 'Verification session expired or invalid. Please verify your email again.'
      });
    }

    // Invalidate the token immediately to prevent replay submissions
    const { error: clearTokenError } = await supabase
      .from('otp_verifications')
      .update({ verification_token: null })
      .eq('id', tokenRecord.id);
    assertNoDbError(clearTokenError, 'Failed to invalidate verification token');

    // Upsert petitioner
    const cleanName = name.trim();
    const cleanConstituency = constituency ? constituency.trim() : 'Madurai Central';
    const petitionerId = await upsertPetitioner(supabase, {
      email: cleanEmail,
      phone: cleanPhone,
      name: cleanName,
      constituency: cleanConstituency
    });

    // Generate unique petition reference number: VMS-YYMM-XXXXXX
    const dateObj = new Date();
    const yearMonth = `${dateObj.getFullYear().toString().slice(-2)}${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const referenceNo = `VMS-${yearMonth}-${randomSuffix}`;

    const cleanSubject = subject.trim();
    const cleanDetails = details.trim();
    const cleanCategory = category ? category.trim() : 'Public Welfare';
    const cleanDepartment = department && department.trim() ? department.trim() : 'General Administration';

    // Parse optional uploaded document/attachment (PDF, Image, Video, Doc)
    let cleanAttachmentName = null;
    let cleanAttachmentType = null;
    let cleanAttachmentData = null;

    if (attachment && typeof attachment === 'object') {
      if (attachment.name && typeof attachment.name === 'string') {
        cleanAttachmentName = attachment.name.trim().slice(0, 255);
      }
      if (attachment.type && typeof attachment.type === 'string') {
        cleanAttachmentType = attachment.type.trim().slice(0, 100);
      }
      if (attachment.data && typeof attachment.data === 'string') {
        // Support base64 data URLs up to 40MB (supports videos, photos, docs)
        if (attachment.data.startsWith('data:') && attachment.data.length <= 40 * 1024 * 1024) {
          cleanAttachmentData = attachment.data;
        }
      }
    }

    // Parse optional WhatsApp Voice Note attachment
    let cleanVoiceAttachmentName = null;
    let cleanVoiceAttachmentType = null;
    let cleanVoiceAttachmentData = null;

    if (voiceAttachment && typeof voiceAttachment === 'object') {
      if (voiceAttachment.name && typeof voiceAttachment.name === 'string') {
        cleanVoiceAttachmentName = voiceAttachment.name.trim().slice(0, 255);
      }
      if (voiceAttachment.type && typeof voiceAttachment.type === 'string') {
        cleanVoiceAttachmentType = voiceAttachment.type.trim().slice(0, 100);
      }
      if (voiceAttachment.data && typeof voiceAttachment.data === 'string') {
        if (voiceAttachment.data.startsWith('data:') && voiceAttachment.data.length <= 40 * 1024 * 1024) {
          cleanVoiceAttachmentData = voiceAttachment.data;
        }
      }
    }

    // Insert petition into Supabase (mustafa_database)
    const { data: insertedPetition, error: insertPetitionError } = await supabase
      .from('petitions')
      .insert({
        reference_no: referenceNo,
        petitioner_id: petitionerId,
        email: cleanEmail || null,
        phone: cleanPhone || null,
        subject: cleanSubject,
        description: cleanDetails,
        category: cleanCategory,
        department: cleanDepartment,
        status: 'Received',
        attachment_name: cleanAttachmentName,
        attachment_type: cleanAttachmentType,
        attachment_data: cleanAttachmentData,
        voice_attachment_name: cleanVoiceAttachmentName,
        voice_attachment_type: cleanVoiceAttachmentType,
        voice_attachment_data: cleanVoiceAttachmentData
      })
      .select('id')
      .single();
    assertNoDbError(insertPetitionError, 'Failed to save petition');

    const petitionId = insertedPetition.id;

    // Record initial status in status history
    const { error: historyError } = await supabase
      .from('petition_status_history')
      .insert({
        petition_id: petitionId,
        status: 'Received',
        comments: 'Petition registered successfully via Citizen Portal.',
        updated_by: 'Constituency Office'
      });
    assertNoDbError(historyError, 'Failed to create petition history');

    // Automatically send full petition notification ONLY to ironkyle007@gmail.com immediately after database storage
    // Does NOT send notification to petition submitter, per requirement
    sendAdminPetitionNotificationEmail({
      referenceNo,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      constituency: cleanConstituency,
      subject: cleanSubject,
      category: cleanCategory,
      department: cleanDepartment,
      details: cleanDetails,
      attachmentName: cleanAttachmentName,
      attachmentType: cleanAttachmentType,
      attachmentData: cleanAttachmentData,
      voiceAttachmentName: cleanVoiceAttachmentName,
      voiceAttachmentType: cleanVoiceAttachmentType,
      voiceAttachmentData: cleanVoiceAttachmentData,
      createdAt: new Date()
    }).catch((emailErr) => {
      // If email delivery fails, keep the petition safely stored in database and log the error
      console.error(`[Admin Notification Delivery Error for ${referenceNo}]:`, emailErr.message);
    });

    return res.status(201).json({
      success: true,
      message: 'Petition submitted successfully and recorded in the database.',
      referenceNo,
      petition: {
        referenceNo,
        petitionerName: cleanName,
        email: cleanEmail ? maskEmail(cleanEmail) : null,
        phone: cleanPhone ? `+91 ******${cleanPhone.slice(-4)}` : null,
        subject: cleanSubject,
        status: 'Received',
        hasAttachment: !!(cleanAttachmentName || cleanVoiceAttachmentName),
        hasDocAttachment: !!cleanAttachmentName,
        hasVoiceAttachment: !!cleanVoiceAttachmentName,
        attachmentName: cleanAttachmentName,
        voiceAttachmentName: cleanVoiceAttachmentName,
        createdAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('[Submit Petition Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit petition. Please try again.'
    });
  }
});

/**
 * Track Petition: Displays verified tracking info only after OTP verification
 */
app.post('/api/petitions/track', petitionActionLimiter, async (req, res) => {
  try {
    const { verificationToken, referenceNo, email, phone } = req.body;

    if (!verificationToken || typeof verificationToken !== 'string') {
      return res.status(401).json({
        success: false,
        message: 'Security verification required. Please verify via OTP to view petition status.'
      });
    }

    const cleanEmail = sanitizeEmail(email);
    const cleanPhone = sanitizePhone(phone);

    if (!cleanEmail && !cleanPhone) {
      return res.status(400).json({ success: false, message: 'Registered email address or mobile number is required.' });
    }

    if (!referenceNo || typeof referenceNo !== 'string') {
      return res.status(400).json({ success: false, message: 'Petition reference number is required.' });
    }

    const cleanRef = sanitizeReferenceNo(referenceNo);
    if (!cleanRef) {
      return res.status(400).json({ success: false, message: 'Valid petition reference number is required.' });
    }
    const supabase = await getSupabase();

    // Verify token validity for tracking
    const tokenRecord = await verifyOtpSessionToken(supabase, {
      verificationToken,
      email: cleanEmail,
      phone: cleanPhone,
      purposes: ['track_petition', 'login'],
      maxAgeMinutes: 30
    });

    if (!tokenRecord) {
      return res.status(403).json({
        success: false,
        message: 'Tracking session expired or unauthorized. Please verify your email again.'
      });
    }

    // Query petition and petitioner details
    const petition = await findPetitionByRefAndIdentity(supabase, {
      referenceNo: cleanRef,
      email: cleanEmail,
      phone: cleanPhone,
      selectColumns: `
        id, reference_no, subject, description, category, department, status,
        admin_notes, created_at, updated_at, email, phone,
        attachment_name, attachment_type, attachment_data,
        voice_attachment_name, voice_attachment_type, voice_attachment_data,
        petitioners ( name, email, phone, constituency )
      `
    });

    if (!petition) {
      return res.status(404).json({
        success: false,
        message: `No record found for reference number "${cleanRef}" registered to this account.`
      });
    }

    // Query status history timeline
    const { data: history, error: historyError } = await supabase
      .from('petition_status_history')
      .select('id, status, comments, updated_by, created_at')
      .eq('petition_id', petition.id)
      .order('created_at', { ascending: true });
    assertNoDbError(historyError, 'Failed to query status history');

    return res.json({
      success: true,
      petition: {
        referenceNo: petition.reference_no,
        subject: petition.subject,
        description: petition.description,
        category: petition.category,
        department: petition.department || 'General Administration',
        status: petition.status,
        adminNotes: petition.admin_notes,
        createdAt: petition.created_at,
        updatedAt: petition.updated_at,
        petitionerName: petition.petitioners?.name || 'Citizen',
        constituency: petition.petitioners?.constituency || 'Madurai Central',
        maskedEmail: petition.email ? maskEmail(petition.email) : null,
        maskedPhone: petition.phone ? `+91 ******${petition.phone.slice(-4)}` : null,
        attachmentName: petition.attachment_name || null,
        attachmentType: petition.attachment_type || null,
        attachmentData: petition.attachment_data || null,
        voiceAttachmentName: petition.voice_attachment_name || null,
        voiceAttachmentType: petition.voice_attachment_type || null,
        voiceAttachmentData: petition.voice_attachment_data || null,
        history: (history || []).map((item) => ({
          status: item.status,
          comments: item.comments,
          updatedBy: item.updated_by,
          date: item.created_at
        }))
      }
    });
  } catch (error) {
    console.error('[Track Petition Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to track petition. Please try again.'
    });
  }
});

/**
 * Citizen Login Petitions: Retrieves all petitions submitted by a verified email
 */
app.post('/api/citizen/my-petitions', petitionActionLimiter, async (req, res) => {
  try {
    const { verificationToken, email } = req.body;
    const cleanEmail = sanitizeEmail(email);

    if (!verificationToken || !cleanEmail) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const supabase = await getSupabase();
    const tokenRecord = await verifyOtpSessionToken(supabase, {
      verificationToken,
      email: cleanEmail,
      phone: null,
      purposes: ['login', 'submit_petition', 'track_petition'],
      maxAgeMinutes: 60
    });

    if (!tokenRecord) {
      return res.status(403).json({ success: false, message: 'Session expired. Please log in again.' });
    }

    const { data: petitionsByEmail, error: pEmailErr } = await supabase
      .from('petitions')
      .select('id, reference_no, subject, category, department, status, created_at, attachment_name')
      .ilike('email', cleanEmail)
      .order('id', { ascending: false });
    assertNoDbError(pEmailErr, 'Failed to load citizen petitions by email');

    const { data: matchingPetitioners, error: cEmailErr } = await supabase
      .from('petitioners')
      .select('id')
      .ilike('email', cleanEmail);
    assertNoDbError(cEmailErr, 'Failed to look up citizen profile');

    let combined = [...(petitionsByEmail || [])];
    const petitionerIds = (matchingPetitioners || []).map((c) => c.id);
    if (petitionerIds.length > 0) {
      const { data: petitionsByPetitioner, error: pCidErr } = await supabase
        .from('petitions')
        .select('id, reference_no, subject, category, department, status, created_at, attachment_name')
        .in('petitioner_id', petitionerIds)
        .order('id', { ascending: false });
      assertNoDbError(pCidErr, 'Failed to load citizen petitions by profile');

      const seenIds = new Set(combined.map((p) => p.id));
      for (const row of petitionsByPetitioner || []) {
        if (!seenIds.has(row.id)) {
          seenIds.add(row.id);
          combined.push(row);
        }
      }
    }

    combined.sort((a, b) => b.id - a.id);
    const petitions = combined;

    return res.json({
      success: true,
      email: cleanEmail,
      petitions: petitions.map((p) => ({
        referenceNo: p.reference_no,
        subject: p.subject,
        category: p.category,
        department: p.department || 'General Administration',
        status: p.status,
        hasAttachment: !!p.attachment_name,
        attachmentName: p.attachment_name || null,
        createdAt: p.created_at
      }))
    });
  } catch (error) {
    console.error('[My Petitions Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// MLA CONSTITUENCY OFFICE ADMIN PORTAL APIS
// ==========================================

// In-memory admin session storage: sessionToken -> { username, role, loginAt }
const adminSessions = new Map();

function verifyAdminSession(req) {
  const authHeader = req.headers.authorization || '';
  let token = '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.headers['x-admin-token']) {
    token = String(req.headers['x-admin-token']).trim();
  }
  if (!token) return null;
  const session = adminSessions.get(token);
  if (!session) return null;

  // Session expiry: 7 days
  if (Date.now() - session.loginAt > 7 * 24 * 60 * 60 * 1000) {
    adminSessions.delete(token);
    return null;
  }
  return session;
}

function requireAdminAuth(req, res, next) {
  const session = verifyAdminSession(req);
  if (!session) {
    return res.status(401).json({
      success: false,
      message: 'அங்கீகரிக்கப்படாத அணுகல். நிர்வாக அமர்வு காலாவதியானது (Unauthorized admin session. Please log in again).'
    });
  }
  req.adminSession = session;
  next();
}

/**
 * Admin Login Endpoint
 * Default credentials: username 'admin', password '1234'
 */
app.post('/api/admin/login', (req, res) => {
  try {
    const { username, password } = req.body || {};
    const configuredUser = (process.env.ADMIN_USERNAME || 'admin').trim();
    const configuredPass = (process.env.ADMIN_PASSWORD || '1234').trim();

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'பயனர்பெயர் மற்றும் கடவுச்சொல்லை உள்ளிடவும் (Username and password are required).'
      });
    }

    if (username.trim() !== configuredUser || String(password).trim() !== configuredPass) {
      return res.status(401).json({
        success: false,
        message: 'தவறான பயனர்பெயர் அல்லது கடவுச்சொல் (Invalid admin username or password).'
      });
    }

    // Generate secure crypto session token
    const token = 'adm_' + crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, {
      username: configuredUser,
      role: 'Constituency Administrator',
      loginAt: Date.now()
    });

    console.log(`[Admin Portal] Administrator "${configuredUser}" logged in successfully at ${new Date().toISOString()}`);

    return res.json({
      success: true,
      message: 'நிர்வாக உள்நுழைவு வெற்றிகரமானது (Admin login successful).',
      token,
      user: {
        username: configuredUser,
        role: 'தொகுதி அலுவலக நிர்வாகி'
      }
    });
  } catch (error) {
    console.error('[Admin Login Error]:', error.message);
    return res.status(500).json({ success: false, message: 'நிர்வாக உள்நுழைவு தோல்வியடைந்தது.' });
  }
});

/**
 * Admin Logout Endpoint
 */
app.post('/api/admin/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : String(req.headers['x-admin-token'] || '').trim();
  if (token) {
    adminSessions.delete(token);
  }
  return res.json({ success: true, message: 'வெற்றிகரமாக வெளியேற்றப்பட்டது (Logged out successfully).' });
});

/**
 * Admin Verify Session Endpoint
 */
app.get('/api/admin/verify', requireAdminAuth, (req, res) => {
  return res.json({
    success: true,
    authenticated: true,
    user: req.adminSession
  });
});

/**
 * Admin Petitions List Endpoint
 * Fetches all petitions joined with petitioner info and calculates summary statistics
 */
app.get('/api/admin/petitions', requireAdminAuth, async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { data: petitionRows, error } = await supabase
      .from('petitions')
      .select(`
        id,
        reference_no,
        subject,
        description,
        category,
        department,
        status,
        admin_notes,
        attachment_name,
        attachment_type,
        voice_attachment_name,
        voice_attachment_type,
        created_at,
        updated_at,
        email,
        phone,
        petitioners ( name, phone, email, constituency )
      `)
      .order('id', { ascending: false });

    assertNoDbError(error, 'Failed to fetch admin petitions');

    const rows = (petitionRows || []).map((p) => ({
      id: p.id,
      reference_no: p.reference_no,
      subject: p.subject,
      description: p.description,
      category: p.category,
      department: p.department || 'General Administration',
      status: p.status,
      admin_notes: p.admin_notes,
      attachment_name: p.attachment_name,
      attachment_type: p.attachment_type,
      has_attachment: Boolean(p.attachment_name),
      voice_attachment_name: p.voice_attachment_name,
      voice_attachment_type: p.voice_attachment_type,
      has_voice_attachment: Boolean(p.voice_attachment_name),
      created_at: p.created_at,
      updated_at: p.updated_at,
      petitioner_name: p.petitioners?.name || 'பொதுமக்கள்',
      petitioner_phone: p.phone || p.petitioners?.phone || '',
      petitioner_email: p.email || p.petitioners?.email || '',
      constituency: p.petitioners?.constituency || 'மதுரை மத்தியம்'
    }));

    const stats = {
      total: rows.length,
      received: 0,
      underReview: 0,
      inProgress: 0,
      resolved: 0,
      rejected: 0
    };

    rows.forEach((r) => {
      const st = (r.status || '').toLowerCase().replace(/\s+/g, '');
      if (st === 'received') stats.received++;
      else if (st === 'underreview') stats.underReview++;
      else if (st === 'inprogress') stats.inProgress++;
      else if (st === 'resolved') stats.resolved++;
      else if (st === 'rejected') stats.rejected++;
      else stats.received++;
    });

    return res.json({
      success: true,
      stats,
      petitions: rows.map((r) => ({
        id: r.id,
        referenceNo: r.reference_no,
        petitionerName: r.petitioner_name,
        phone: r.petitioner_phone,
        email: r.petitioner_email,
        constituency: r.constituency,
        subject: r.subject,
        description: r.description,
        category: r.category,
        department: r.department || 'General Administration',
        status: r.status,
        adminNotes: r.admin_notes,
        hasAttachment: !!(r.has_attachment || r.has_voice_attachment || r.attachment_name || r.voice_attachment_name),
        hasDocAttachment: !!(r.has_attachment || r.attachment_name),
        hasVoiceAttachment: !!(r.has_voice_attachment || r.voice_attachment_name),
        attachmentName: r.attachment_name,
        attachmentType: r.attachment_type,
        voiceAttachmentName: r.voice_attachment_name,
        voiceAttachmentType: r.voice_attachment_type,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      }))
    });
  } catch (error) {
    console.error('[Admin Petitions Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message || 'மனுக்களை ஏற்றுவதில் பிழை ஏற்பட்டது.' });
  }
});

/**
 * Admin Single Petition Detail & History
 */
app.get('/api/admin/petitions/:id', requireAdminAuth, async (req, res) => {
  try {
    const petitionId = parseInt(req.params.id, 10);
    if (!petitionId) {
      return res.status(400).json({ success: false, message: 'செல்லுபடியாகாத மனு எண்.' });
    }

    const supabase = await getSupabase();
    const { data: p, error } = await supabase
      .from('petitions')
      .select(`
        id,
        reference_no,
        subject,
        description,
        category,
        department,
        status,
        admin_notes,
        attachment_name,
        attachment_type,
        voice_attachment_name,
        voice_attachment_type,
        created_at,
        updated_at,
        email,
        phone,
        petitioners ( name, phone, email, address, constituency )
      `)
      .eq('id', petitionId)
      .maybeSingle();

    assertNoDbError(error, 'Failed to fetch petition detail');

    if (!p) {
      return res.status(404).json({ success: false, message: 'மனு காணப்படவில்லை.' });
    }

    const petitionDetail = {
      id: p.id,
      reference_no: p.reference_no,
      subject: p.subject,
      description: p.description,
      category: p.category,
      department: p.department || 'General Administration',
      status: p.status,
      admin_notes: p.admin_notes,
      attachment_name: p.attachment_name,
      attachment_type: p.attachment_type,
      has_attachment: Boolean(p.attachment_name),
      voice_attachment_name: p.voice_attachment_name,
      voice_attachment_type: p.voice_attachment_type,
      has_voice_attachment: Boolean(p.voice_attachment_name),
      created_at: p.created_at,
      updated_at: p.updated_at,
      petitioner_name: p.petitioners?.name || 'பொதுமக்கள்',
      petitioner_phone: p.phone || p.petitioners?.phone || '',
      petitioner_email: p.email || p.petitioners?.email || '',
      petitioner_address: p.petitioners?.address || '',
      constituency: p.petitioners?.constituency || 'மதுரை மத்தியம்'
    };

    const { data: history, error: historyError } = await supabase
      .from('petition_status_history')
      .select('status, comments, updated_by, created_at')
      .eq('petition_id', petitionId)
      .order('id', { ascending: true });
    assertNoDbError(historyError, 'Failed to fetch petition history');

    return res.json({
      success: true,
      petition: petitionDetail,
      history: (history || []).map((h) => ({
        status: h.status,
        comments: h.comments,
        updatedBy: h.updated_by,
        date: h.created_at
      }))
    });
  } catch (error) {
    console.error('[Admin Petition Detail Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Admin Attachment Loader: Stream / return base64 attachment data on demand
 */
app.get('/api/admin/petitions/:id/attachment', requireAdminAuth, async (req, res) => {
  try {
    const petitionId = parseInt(req.params.id, 10);
    const supabase = await getSupabase();
    const { data: attRow, error } = await supabase
      .from('petitions')
      .select(`
        reference_no, attachment_name, attachment_type, attachment_data,
        voice_attachment_name, voice_attachment_type, voice_attachment_data
      `)
      .eq('id', petitionId)
      .maybeSingle();

    assertNoDbError(error, 'Failed to fetch petition attachment');

    if (!attRow || (!attRow.attachment_data && !attRow.voice_attachment_data && !attRow.attachment_name && !attRow.voice_attachment_name)) {
      return res.status(404).json({ success: false, message: 'இணைப்பு ஆவணம் எதுவும் இல்லை.' });
    }
    const payload = {
      success: true,
      referenceNo: attRow.reference_no,
      name: attRow.attachment_name,
      type: attRow.attachment_type,
      data: attRow.attachment_data,
      attachmentName: attRow.attachment_name,
      attachmentType: attRow.attachment_type,
      attachmentData: attRow.attachment_data,
      voiceName: attRow.voice_attachment_name,
      voiceType: attRow.voice_attachment_type,
      voiceData: attRow.voice_attachment_data,
      voiceAttachmentName: attRow.voice_attachment_name,
      voiceAttachmentType: attRow.voice_attachment_type,
      voiceAttachmentData: attRow.voice_attachment_data,
      attachment: {
        name: attRow.attachment_name,
        type: attRow.attachment_type,
        data: attRow.attachment_data,
        attachmentName: attRow.attachment_name,
        attachmentType: attRow.attachment_type,
        attachmentData: attRow.attachment_data,
        voiceName: attRow.voice_attachment_name,
        voiceType: attRow.voice_attachment_type,
        voiceData: attRow.voice_attachment_data,
        voiceAttachmentName: attRow.voice_attachment_name,
        voiceAttachmentType: attRow.voice_attachment_type,
        voiceAttachmentData: attRow.voice_attachment_data
      }
    };

    return res.json(payload);
  } catch (error) {
    console.error('[Admin Attachment Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Admin Update Petition Status: Updates status, saves admin remarks, and appends to history log
 */
app.post('/api/admin/petitions/:id/update-status', requireAdminAuth, async (req, res) => {
  try {
    const petitionId = parseInt(req.params.id, 10);
    const { status, adminNotes, department } = req.body || {};

    const validStatuses = ['Received', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `செல்லுபடியாகாத நிலை. அனுமதிக்கப்பட்டவை: ${validStatuses.join(', ')}`
      });
    }

    const cleanNotes = (adminNotes || '').trim();
    const cleanDept = (department || '').trim();
    const supabase = await getSupabase();

    const { data: petition, error: petCheckErr } = await supabase
      .from('petitions')
      .select('id, reference_no, email, subject, department')
      .eq('id', petitionId)
      .maybeSingle();
    assertNoDbError(petCheckErr, 'Failed to look up petition');

    if (!petition) {
      return res.status(404).json({ success: false, message: 'மனு காணப்படவில்லை.' });
    }

    // Update main petition status, admin notes and department
    const { error: updateError } = await supabase
      .from('petitions')
      .update({
        status,
        admin_notes: cleanNotes || null,
        department: cleanDept || petition.department,
        updated_at: new Date().toISOString()
      })
      .eq('id', petitionId);
    assertNoDbError(updateError, 'Failed to update petition status');

    // Record into status timeline
    const historyRemark = cleanNotes
      ? (cleanDept ? `[துறை: ${cleanDept}] ${cleanNotes}` : cleanNotes)
      : (cleanDept ? `மனு "${cleanDept}" துறைக்கு ஒதுக்கப்பட்டது. நிலை: "${status}".` : `மனுவின் நிலை "${status}" என மாற்றப்பட்டது.`);

    const { error: insertHistoryError } = await supabase
      .from('petition_status_history')
      .insert({
        petition_id: petitionId,
        status,
        comments: historyRemark,
        updated_by: 'மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா தொகுதி அலுவலகம்'
      });
    assertNoDbError(insertHistoryError, 'Failed to record status history');

    return res.json({
      success: true,
      message: `மனு ${petition.reference_no} நிலை "${status}" என வெற்றிகரமாக மாற்றப்பட்டது.`,
      status,
      adminNotes: cleanNotes,
      department: cleanDept || petition.department,
      historyItem: {
        status,
        comments: historyRemark,
        updatedBy: 'மதார் பதூருதீன் (எ) வி.எம்.எஸ். முஸ்தபா தொகுதி அலுவலகம்',
        date: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('[Admin Update Status Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message || 'நிலை மாற்றுவதில் பிழை ஏற்பட்டது.' });
  }
});

/**
 * Admin Reports Summary: Breakdown by Department & Status
 */
app.get('/api/admin/reports/summary', requireAdminAuth, async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { data: petitions, error } = await supabase
      .from('petitions')
      .select('department, status');
    assertNoDbError(error, 'Failed to fetch reports summary');

    const deptMap = new Map();
    let total = 0;
    let totalResolved = 0;

    for (const p of petitions || []) {
      total++;
      if (p.status === 'Resolved') totalResolved++;
      const dept = p.department || 'General Administration';
      if (!deptMap.has(dept)) {
        deptMap.set(dept, {
          department: dept,
          total: 0,
          received: 0,
          underReview: 0,
          inProgress: 0,
          resolved: 0,
          rejected: 0
        });
      }
      const entry = deptMap.get(dept);
      entry.total++;
      if (p.status === 'Received') entry.received++;
      else if (p.status === 'Under Review') entry.underReview++;
      else if (p.status === 'In Progress') entry.inProgress++;
      else if (p.status === 'Resolved') entry.resolved++;
      else if (p.status === 'Rejected') entry.rejected++;
    }

    const deptCounts = Array.from(deptMap.values()).sort((a, b) => b.total - a.total);

    return res.json({
      success: true,
      departmentStats: deptCounts,
      overall: { total, totalResolved }
    });
  } catch (error) {
    console.error('[Admin Reports Summary Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Admin Reports CSV Export
 */
app.get('/api/admin/reports/csv', requireAdminAuth, async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { data: petitionRows, error } = await supabase
      .from('petitions')
      .select(`
        reference_no,
        created_at,
        phone,
        email,
        subject,
        category,
        department,
        status,
        admin_notes,
        petitioners ( name, phone, email, constituency )
      `)
      .order('id', { ascending: false });
    assertNoDbError(error, 'Failed to export petitions CSV');

    const rows = (petitionRows || []).map((p) => ({
      reference_no: p.reference_no,
      created_at: p.created_at,
      petitioner_name: p.petitioners?.name || 'பொதுமக்கள்',
      phone: p.phone || p.petitioners?.phone || '',
      email: p.email || p.petitioners?.email || '',
      constituency: p.petitioners?.constituency || 'மதுரை மத்தியம்',
      subject: p.subject,
      category: p.category,
      department: p.department || 'General Administration',
      status: p.status,
      admin_notes: p.admin_notes || ''
    }));

    const headers = ['Reference No', 'Date', 'Petitioner Name', 'Phone', 'Email', 'Constituency', 'Subject', 'Category', 'Department', 'Status', 'Admin Remarks'];
    const csvRows = [headers.join(',')];

    for (const r of rows) {
      const escape = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
      csvRows.push([
        escape(r.reference_no),
        escape(new Date(r.created_at).toISOString().slice(0, 10)),
        escape(r.petitioner_name),
        escape(r.phone),
        escape(r.email),
        escape(r.constituency),
        escape(r.subject),
        escape(r.category),
        escape(r.department),
        escape(r.status),
        escape(r.admin_notes)
      ].join(','));
    }

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="Petitions_Report_${new Date().toISOString().slice(0, 10)}.csv"`);
    return res.send(csvContent);
  } catch (error) {
    console.error('[Admin Reports CSV Error]:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Global API error handler ensuring JSON responses
app.use('/api', (err, req, res, next) => {
  console.error('[API Error]:', err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error occurred.'
  });
});

// ---------------- STATIC FRONTEND SERVING ---------------- //
const distPath = path.resolve(__dirname, '../dist');
const publicPath = path.resolve(__dirname, '../public');

// Serve compiled static assets from dist/ and public/
app.use(express.static(distPath));
app.use(express.static(publicPath));

// Fallback: for any non-API GET request, serve dist/index.html (Single Page Application)
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: `API route "${req.path}" not found.` });
  }

  const indexPath = path.resolve(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }

  return res.status(404).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Frontend Build Required</title>
      </head>
      <body style="font-family:sans-serif;padding:40px;text-align:center;background:#f7f4ed;color:#251914;">
        <h2 style="color:#78221e;">Frontend build not found</h2>
        <p>Please run <code>npm run build</code> in the project directory, or view the live development server on <a href="https://localhost:5173" style="color:#78221e;">https://localhost:5173</a>.</p>
      </body>
    </html>
  `);
});

// Start server immediately on 0.0.0.0 and PORT to guarantee instant port binding on Render
function startServer() {
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] V.M.S. Mustafa Backend API running on port ${PORT}`);
    const smtpStatus = getSmtpStatus();
    console.log(`[SMTP] Status: ${smtpStatus.status} (Host: ${smtpStatus.host}:${smtpStatus.port}, User: ${smtpStatus.senderEmail})`);
  });

  // Render Load Balancer compatibility: keep-alive > 90s prevents 502 Bad Gateway errors
  server.keepAliveTimeout = 120 * 1000;
  server.headersTimeout = 125 * 1000;

  // Initialize database concurrently
  initDatabase().catch((dbErr) => {
    console.error('[Database Error during startup]:', dbErr.message);
  });

  // Graceful shutdown handling for Render zero-downtime deploys
  const gracefulShutdown = (signal) => {
    console.log(`[Server] Received ${signal}, closing server gracefully...`);
    server.close(() => {
      console.log('[Server] HTTP connections closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

startServer();
