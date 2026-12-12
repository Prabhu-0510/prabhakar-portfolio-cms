import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin } from './supabaseAdmin.js';

const SESSION_COOKIE_NAME = 'pa_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

interface SessionPayload {
  email: string;
  iat: number;
  exp: number;
  nonce: string;
}

export function isAdminAuthConfigured(): boolean {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return Boolean(
    process.env.ADMIN_EMAIL &&
      process.env.ADMIN_PASSWORD_HASH &&
      secret &&
      secret.length >= 32
  );
}

export function setNoStoreHeaders(res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store, private, max-age=0');
  res.setHeader('Pragma', 'no-cache');
}

export function getAdminEmail(): string {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) {
    throw new Error('ADMIN_EMAIL environment variable is not configured.');
  }
  return email;
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('ADMIN_SESSION_SECRET must be at least 32 characters.');
  }
  return secret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto
    .scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 })
    .toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }

  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;

  return crypto.timingSafeEqual(derived, expected);
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(email: string): string {
  const secret = getSessionSecret();
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    email,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  try {
    const secret = getSessionSecret();
    const expectedSig = signPayload(encoded, secret);
    const sigBuf = Buffer.from(signature, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;

    const now = Math.floor(Date.now() / 1000);
    if (!decoded.email || !decoded.exp || decoded.exp < now) {
      return null;
    }
    if (decoded.email.toLowerCase() !== getAdminEmail()) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export function parseCookies(req: VercelRequest): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

function shouldUseSecureCookie(req: VercelRequest): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.includes('https')) return true;
  return process.env.NODE_ENV === 'production' && !String(req.headers.host || '').startsWith('localhost');
}

export function setSessionCookie(req: VercelRequest, res: VercelResponse, token: string): void {
  const secureFlag = shouldUseSecureCookie(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${SESSION_TTL_SECONDS}; SameSite=Lax${secureFlag}`
  );
}

export function clearSessionCookie(req: VercelRequest, res: VercelResponse): void {
  const secureFlag = shouldUseSecureCookie(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${secureFlag}`
  );
}

export function verifyCsrfOrigin(req: VercelRequest): boolean {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const secFetchSite = req.headers['sec-fetch-site'];
  if (typeof secFetchSite === 'string' && secFetchSite.toLowerCase() === 'cross-site') {
    return false;
  }

  const host = req.headers.host;
  if (!host) return false;

  const origin = req.headers.origin;
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = req.headers.referer;
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  return true;
}

export function requireAdminSession(
  req: VercelRequest,
  res: VercelResponse
): SessionPayload | null {
  setNoStoreHeaders(res);

  if (!verifyCsrfOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return null;
  }

  const cookies = parseCookies(req);
  const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized. Administrator login required.' });
    return null;
  }

  return session;
}

export function getClientIpKey(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  const rawIp =
    typeof fwd === 'string'
      ? fwd.split(',')[0].trim()
      : Array.isArray(fwd)
      ? fwd[0]
      : req.socket?.remoteAddress || 'unknown';
  return crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 32);
}

export async function checkLoginRateLimit(
  ipKey: string
): Promise<{ blocked: boolean; retryAfterMinutes?: number }> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('admin_login_attempts')
    .select('attempts, locked_until')
    .eq('ip_key', ipKey)
    .maybeSingle();

  if (!data?.locked_until) {
    return { blocked: false };
  }

  const lockedUntil = new Date(data.locked_until).getTime();
  const now = Date.now();
  if (lockedUntil > now) {
    return {
      blocked: true,
      retryAfterMinutes: Math.max(1, Math.ceil((lockedUntil - now) / 60000)),
    };
  }

  return { blocked: false };
}

export async function recordFailedLogin(ipKey: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('admin_login_attempts')
    .select('attempts')
    .eq('ip_key', ipKey)
    .maybeSingle();

  const nextAttempts = (data?.attempts ?? 0) + 1;
  const lockedUntil =
    nextAttempts >= MAX_LOGIN_ATTEMPTS
      ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString()
      : null;

  await supabase.from('admin_login_attempts').upsert({
    ip_key: ipKey,
    attempts: nextAttempts,
    locked_until: lockedUntil,
    updated_at: new Date().toISOString(),
  });
}

export async function clearLoginFailures(ipKey: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  await supabase.from('admin_login_attempts').delete().eq('ip_key', ipKey);
}
