import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');

/**
 * Minimal, dependency-free .env loader.
 * Never overwrites variables that are already set in process.env.
 */
function loadDotEnv(envFilePath) {
  try {
    if (!fs.existsSync(envFilePath)) return;
    const raw = fs.readFileSync(envFilePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
      if (process.env[key] !== undefined) continue;

      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  } catch (err) {
    console.warn('[config] Unable to read .env file:', err.message);
  }
}

loadDotEnv(path.join(ROOT_DIR, '.env'));

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

// Resolve relative database paths from the project root for predictable Windows/Linux behavior
const rawDbPath = process.env.DATABASE_PATH || './data/alilace.db';
const dbPath = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(ROOT_DIR, rawDbPath);

const defaultOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4000',
  'http://127.0.0.1:4000',
];

const allowedOrigins = (process.env.ALLOWED_ORIGINS || defaultOrigins.join(','))
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const portNum = Number.parseInt(process.env.PORT || '4000', 10);

export const config = {
  nodeEnv,
  isProd,
  port: Number.isFinite(portNum) && portNum > 0 && portNum <= 65535 ? portNum : 4000,
  dbPath,
  distDir: path.join(ROOT_DIR, 'dist'),
  trustProxy: process.env.TRUST_PROXY === 'true',
  // Always set Secure cookies in production unless explicitly disabled for local HTTP testing
  cookieSecure: isProd ? process.env.COOKIE_SECURE !== 'false' : process.env.COOKIE_SECURE === 'true',
  allowedOrigins,

  // Strictly isolated cookie names & paths so Customer endpoints never receive the Admin cookie
  adminCookieName: 'alilace_admin_sid',
  adminCookiePath: '/api/admin',
  adminSessionMs: 15 * 60 * 1000, // 15 minutes (renewable & rotates token)

  customerCookieName: 'alilace_cust_sid',
  customerCookiePath: '/api',
  customerSessionMs: 24 * 60 * 60 * 1000, // 24 hours

  // Brute-force lockout policy enforced in SQLite across requests and restarts
  maxFailedLogins: 5,
  baseLockoutMs: 30 * 1000,
  maxLockoutMs: 15 * 60 * 1000,

  bcryptRounds: 12,
  maxWishlistItems: 24,

  seedDemoData:
    process.env.SEED_DEMO_DATA !== undefined
      ? process.env.SEED_DEMO_DATA === 'true'
      : !isProd,

  adminSeedEmail: (process.env.ADMIN_EMAIL || (isProd ? '' : 'admin@alilace.demo')).trim().toLowerCase(),
  adminSeedPassword: process.env.ADMIN_PASSWORD || (isProd ? '' : 'DemoPreview!2026'),
  adminSeedName: (process.env.ADMIN_NAME || 'Atelier Administrator').trim(),
};