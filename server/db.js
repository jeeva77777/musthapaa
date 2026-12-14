import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function getResolvedSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const databaseName = (process.env.SUPABASE_DB_NAME || 'mustafa_database').trim();

  let host = 'not-configured';
  if (url) {
    try {
      host = new URL(url).hostname;
    } catch {
      host = url;
    }
  }

  const isConfigured = Boolean(
    url &&
    key &&
    !url.includes('your-project') &&
    !key.includes('your_')
  );

  return { url, key, databaseName, host, isConfigured };
}

let resolvedConfig = getResolvedSupabaseConfig();
let supabaseClient = null;
let isConnected = false;
let lastDbError = null;

export async function initDatabase() {
  try {
    resolvedConfig = getResolvedSupabaseConfig();

    if (!resolvedConfig.isConfigured) {
      isConnected = false;
      lastDbError =
        'Supabase credentials not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env for mustafa_database.';
      console.warn(`[Supabase] ${lastDbError}`);
      return false;
    }

    supabaseClient = createClient(resolvedConfig.url, resolvedConfig.key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });

    // Verify connectivity and ensure required tables exist in mustafa_database
    const { error } = await supabaseClient
      .from('petitions')
      .select('id')
      .limit(1);

    if (error) {
      const msg = error.message || error.hint || error.details || error.statusText || 'Unknown Supabase error';
      if (
        error.code === '42P01' ||
        error.code === 'PGRST205' ||
        msg.toLowerCase().includes('could not find the table') ||
        msg.toLowerCase().includes('does not exist')
      ) {
        isConnected = false;
        lastDbError =
          `Connected to Supabase (${resolvedConfig.databaseName}), but required tables are not created yet. Please run techmisai-rebuild/supabase/schema.sql in your Supabase SQL Editor.`;
        console.error(`[Supabase Schema Missing] ${lastDbError}`);
        return false;
      }
      throw new Error(msg);
    }

    isConnected = true;
    lastDbError = null;
    console.log(
      `[Supabase] Connected successfully to "${resolvedConfig.databaseName}" (${resolvedConfig.host})`
    );
    return true;
  } catch (error) {
    isConnected = false;
    lastDbError = error.message;
    console.error(`[Supabase Error] Failed to connect to "${resolvedConfig.databaseName}": ${error.message}`);
    return false;
  }
}

export async function getSupabase() {
  if (!supabaseClient || !isConnected) {
    dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });
    const connected = await initDatabase();
    if (!connected || !supabaseClient) {
      throw new Error(
        `Supabase connection failed (${resolvedConfig.databaseName}): ${
          lastDbError || 'Please verify SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env'
        }`
      );
    }
  }
  return supabaseClient;
}

export function getDbStatus() {
  return {
    provider: 'Supabase',
    connected: isConnected,
    host: resolvedConfig.host,
    database: resolvedConfig.databaseName,
    configured: resolvedConfig.isConfigured,
    error: lastDbError
  };
}
