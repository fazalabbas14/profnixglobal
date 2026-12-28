import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..', '..');

// Load root .env first, then server/.env if present (never overrides already set env vars)
dotenv.config({ path: path.join(projectRoot, '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

function toBool(value, fallback = false) {
  if (value === undefined || value === '') return fallback;
  return String(value).toLowerCase() === 'true' || value === '1';
}

function toInt(value, fallback, min = 0) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < min) return fallback;
  return parsed;
}

function normalizeTier(value, fallback = 'delayed') {
  const clean = String(value || '').toLowerCase();
  if (clean === 'live' || clean === 'delayed' || clean === 'reference') return clean;
  return fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: toInt(process.env.PORT, 5000, 1),
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  trustProxy: toBool(process.env.TRUST_PROXY, false),

  rateLimitWindowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 60_000, 1000),
  rateLimitMax: toInt(process.env.RATE_LIMIT_MAX, 120, 10),
  contactRateLimitMax: toInt(process.env.CONTACT_RATE_LIMIT_MAX, 10, 1),

  marketRefreshIntervalMs: toInt(process.env.MARKET_REFRESH_INTERVAL_MS, 15_000, 5_000),
  marketCacheTtlMs: toInt(process.env.MARKET_CACHE_TTL_MS, 15_000, 5_000),
  historyCacheTtlMs: toInt(process.env.HISTORY_CACHE_TTL_MS, 300_000, 30_000),
  requestTimeoutMs: toInt(process.env.REQUEST_TIMEOUT_MS, 8_000, 1_500),

  enableBinancePublic: toBool(process.env.ENABLE_BINANCE_PUBLIC, true),
  enableCoinGeckoPublic: toBool(process.env.ENABLE_COINGECKO_PUBLIC, true),
  enableFrankfurterEcb: toBool(process.env.ENABLE_FRANKFURTER_ECB, true),

  binanceBaseUrl: (process.env.BINANCE_BASE_URL || 'https://api.binance.com').replace(/\/+$/, ''),
  coingeckoBaseUrl: (process.env.COINGECKO_BASE_URL || 'https://api.coingecko.com/api/v3').replace(/\/+$/, ''),
  frankfurterBaseUrl: (process.env.FRANKFURTER_BASE_URL || 'https://api.frankfurter.app').replace(/\/+$/, ''),

  twelveDataApiKey: (process.env.TWELVE_DATA_API_KEY || '').trim(),
  twelveDataBaseUrl: (process.env.TWELVE_DATA_BASE_URL || 'https://api.twelvedata.com').replace(/\/+$/, ''),
  twelveDataTier: normalizeTier(process.env.TWELVE_DATA_TIER, 'delayed'),

  finnhubApiKey: (process.env.FINNHUB_API_KEY || '').trim(),
  finnhubBaseUrl: (process.env.FINNHUB_BASE_URL || 'https://finnhub.io/api/v1').replace(/\/+$/, ''),
  finnhubTier: normalizeTier(process.env.FINNHUB_TIER, 'delayed'),

  smtp: {
    host: (process.env.SMTP_HOST || 'smtp.hostinger.com').trim(),
    port: toInt(process.env.SMTP_PORT, 465, 1),
    secure: toBool(process.env.SMTP_SECURE, true),
    user: (process.env.SMTP_USER || 'support@profnixglobal.uk').trim(),
    pass: (process.env.SMTP_PASS || '').trim(),
    from: (process.env.SMTP_FROM || 'Profnix Global <support@profnixglobal.uk>').trim(),
    recipient: (process.env.CONTACT_RECIPIENT_EMAIL || 'support@profnixglobal.uk').trim()
  },

  submissionsFile: path.resolve(
    projectRoot,
    process.env.SUBMISSIONS_FILE || './server/data/submissions.jsonl'
  ),
  clientDistDir: path.join(projectRoot, 'client', 'dist'),
  projectRoot
};
