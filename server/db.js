import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function getResolvedDbConfig() {
  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  let host = process.env.PGHOST || process.env.DB_HOST || '127.0.0.1';
  let port = parseInt(process.env.PGPORT || process.env.DB_PORT || '5432', 10);
  let user = process.env.PGUSER || process.env.DB_USER || 'postgres';
  let password = process.env.PGPASSWORD || process.env.DB_PASSWORD || '';
  let database = process.env.PGDATABASE || process.env.DB_NAME || 'vms_mustafa_portal';
  let useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1';
  let sslExplicitlyDisabled = process.env.DB_SSL === 'false' || process.env.DB_SSL === '0';

  if (databaseUrl) {
    try {
      const parsedUrl = new URL(databaseUrl);
      if (parsedUrl.hostname) host = parsedUrl.hostname;
      if (parsedUrl.port) port = parseInt(parsedUrl.port, 10);
      if (parsedUrl.username) user = decodeURIComponent(parsedUrl.username);
      if (parsedUrl.password) password = decodeURIComponent(parsedUrl.password);
      if (parsedUrl.pathname && parsedUrl.pathname !== '/') {
        database = decodeURIComponent(parsedUrl.pathname.replace(/^\//, ''));
      }
      const sslMode = (parsedUrl.searchParams.get('sslmode') || parsedUrl.searchParams.get('ssl-mode') || '').toLowerCase();
      if (sslMode === 'disable') {
        useSsl = false;
        sslExplicitlyDisabled = true;
      } else if (sslMode || parsedUrl.searchParams.get('ssl')) {
        useSsl = true;
        sslExplicitlyDisabled = false;
      }
    } catch (urlErr) {
      console.warn('[Database] Could not parse DATABASE_URL, falling back to individual DB_* vars:', urlErr.message);
    }
  }

  // Auto-enable SSL for cloud PostgreSQL providers (Supabase, Render, Neon, RDS, etc.)
  if (!sslExplicitlyDisabled && !useSsl && host && !['127.0.0.1', 'localhost'].includes(host.toLowerCase())) {
    useSsl = true;
  }

  const config = databaseUrl
    ? {
        connectionString: databaseUrl,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000
      }
    : {
        host,
        port,
        user,
        password,
        database,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000
      };

  if (useSsl) {
    config.ssl = { rejectUnauthorized: false };
  }

  return {
    poolConfig: config,
    meta: { host, port, user, database, ssl: useSsl }
  };
}

let resolvedDb = getResolvedDbConfig();
let pool = null;
let isConnected = false;
let lastDbError = null;

export async function initDatabase() {
  try {
    resolvedDb = getResolvedDbConfig();

    if (pool) {
      await pool.end().catch(() => {});
    }

    pool = new Pool(resolvedDb.poolConfig);

    // Verify PostgreSQL connectivity
    const testClient = await pool.connect();
    try {
      await testClient.query('SELECT 1');
    } finally {
      testClient.release();
    }

    // Create or verify required tables
    await createTables();

    isConnected = true;
    lastDbError = null;
    console.log(
      `[Database] Connected successfully to PostgreSQL database "${resolvedDb.meta.database}" at ${resolvedDb.meta.host}:${resolvedDb.meta.port}${resolvedDb.meta.ssl ? ' (SSL enabled)' : ''}`
    );
    return true;
  } catch (error) {
    isConnected = false;
    lastDbError = error.message;
    console.error(`[Database Error] Failed to connect to PostgreSQL: ${error.message}`);
    return false;
  }
}

async function createTables() {
  const client = await pool.connect();
  try {
    // Table 1: petitioners
    await client.query(`
      CREATE TABLE IF NOT EXISTS petitioners (
        id SERIAL PRIMARY KEY,
        phone VARCHAR(20) NULL,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(150) NULL,
        address TEXT NULL,
        constituency VARCHAR(100) DEFAULT 'Madurai Central',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_petitioners_phone ON petitioners (phone);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_petitioners_email ON petitioners (email);`);

    // Table 2: petitions
    await client.query(`
      CREATE TABLE IF NOT EXISTS petitions (
        id SERIAL PRIMARY KEY,
        reference_no VARCHAR(32) NOT NULL UNIQUE,
        petitioner_id INTEGER NOT NULL REFERENCES petitioners(id) ON DELETE CASCADE,
        phone VARCHAR(20) NULL,
        email VARCHAR(150) NULL,
        subject VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) DEFAULT 'Public Welfare',
        department VARCHAR(100) DEFAULT 'General Administration',
        status VARCHAR(30) DEFAULT 'Received' CHECK (status IN ('Received', 'Under Review', 'In Progress', 'Resolved', 'Rejected')),
        admin_notes TEXT NULL,
        attachment_name VARCHAR(255) NULL,
        attachment_type VARCHAR(100) NULL,
        attachment_data TEXT NULL,
        voice_attachment_name VARCHAR(255) NULL,
        voice_attachment_type VARCHAR(100) NULL,
        voice_attachment_data TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_petitions_ref ON petitions (reference_no);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_petitions_phone ON petitions (phone);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_petitions_email ON petitions (email);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_petitions_status ON petitions (status);`);

    // Table 3: petition_status_history
    await client.query(`
      CREATE TABLE IF NOT EXISTS petition_status_history (
        id SERIAL PRIMARY KEY,
        petition_id INTEGER NOT NULL REFERENCES petitions(id) ON DELETE CASCADE,
        status VARCHAR(50) NOT NULL,
        comments TEXT NULL,
        updated_by VARCHAR(120) DEFAULT 'Office of V.M.S. Mustafa',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_history_petition ON petition_status_history (petition_id);`);

    // Table 4: otp_verifications (supports email and phone verification)
    await client.query(`
      CREATE TABLE IF NOT EXISTS otp_verifications (
        id SERIAL PRIMARY KEY,
        email VARCHAR(191) NULL,
        phone VARCHAR(20) NULL,
        otp_hash VARCHAR(128) NOT NULL,
        purpose VARCHAR(50) NOT NULL,
        reference_no VARCHAR(32) NULL,
        attempts INTEGER DEFAULT 0,
        max_attempts INTEGER DEFAULT 5,
        is_verified BOOLEAN DEFAULT FALSE,
        verification_token VARCHAR(128) NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_otp_email_purpose ON otp_verifications (email, purpose);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_otp_phone_purpose ON otp_verifications (phone, purpose);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_otp_token ON otp_verifications (verification_token);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_otp_expires ON otp_verifications (expires_at);`);

    // Safe, non-destructive PostgreSQL migrations for existing schemas
    await client.query(`ALTER TABLE otp_verifications ADD COLUMN IF NOT EXISTS email VARCHAR(191) NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS email VARCHAR(150) NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS attachment_name VARCHAR(255) NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS attachment_type VARCHAR(100) NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS attachment_data TEXT NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS voice_attachment_name VARCHAR(255) NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS voice_attachment_type VARCHAR(100) NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS voice_attachment_data TEXT NULL;`);
    await client.query(`ALTER TABLE petitions ADD COLUMN IF NOT EXISTS department VARCHAR(100) DEFAULT 'General Administration';`);
    await client.query(`ALTER TABLE petitioners ADD COLUMN IF NOT EXISTS email VARCHAR(150) NULL;`);

    console.log('[Database] Verified and initialized all PostgreSQL tables with Email OTP support.');
  } finally {
    client.release();
  }
}

export async function getPool() {
  if (!pool || !isConnected) {
    dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });
    const connected = await initDatabase();
    if (!connected || !pool) {
      throw new Error(
        `Database connection failed: ${
          lastDbError ||
          'Cannot connect to PostgreSQL server at ' + resolvedDb.meta.host + ':' + resolvedDb.meta.port + '. Please verify DATABASE_URL or database configuration in .env'
        }`
      );
    }
  }
  return pool;
}

export function getDbStatus() {
  return {
    connected: isConnected,
    host: resolvedDb.meta.host,
    port: resolvedDb.meta.port,
    database: resolvedDb.meta.database,
    user: resolvedDb.meta.user,
    ssl: resolvedDb.meta.ssl,
    error: lastDbError
  };
}
