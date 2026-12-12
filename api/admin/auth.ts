import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, isSupabaseConfigured } from '../_lib/supabaseAdmin.js';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  clearSessionCookie,
  createSessionToken,
  getAdminEmail,
  getClientIpKey,
  isAdminAuthConfigured,
  parseCookies,
  recordFailedLogin,
  setNoStoreHeaders,
  setSessionCookie,
  verifyCsrfOrigin,
  verifyPassword,
  verifySessionToken,
} from '../_lib/security.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'GET') {
    if (!isAdminAuthConfigured()) {
      return res.status(200).json({ authenticated: false, configured: false });
    }
    const cookies = parseCookies(req);
    const session = verifySessionToken(cookies['pa_admin_session']);
    if (!session) {
      return res.status(200).json({ authenticated: false, configured: true });
    }
    return res.status(200).json({
      authenticated: true,
      configured: true,
      email: session.email,
      expiresAt: session.exp,
    });
  }

  if (!verifyCsrfOrigin(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  if (method === 'DELETE') {
    clearSessionCookie(req, res);
    return res.status(200).json({ ok: true });
  }

  if (method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isAdminAuthConfigured() || !isSupabaseConfigured()) {
    return res.status(503).json({
      error:
        'Administrator authentication or database is not configured yet. Configure environment variables first.',
    });
  }

  const { email, password } = (req.body || {}) as { email?: string; password?: string };
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const ipKey = getClientIpKey(req);
  const rateCheck = await checkLoginRateLimit(ipKey);
  if (rateCheck.blocked) {
    return res.status(429).json({
      error: `Too many failed login attempts. Try again in ${rateCheck.retryAfterMinutes} minute(s).`,
    });
  }

  const configuredEmail = getAdminEmail();
  if (email.trim().toLowerCase() !== configuredEmail) {
    await recordFailedLogin(ipKey);
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  // Check if password was rotated via password reset flow in Supabase; otherwise use env hash
  const supabase = getSupabaseAdmin();
  const { data: credRow } = await supabase
    .from('admin_credentials')
    .select('password_hash')
    .eq('email', configuredEmail)
    .maybeSingle();

  const activeHash = credRow?.password_hash || process.env.ADMIN_PASSWORD_HASH || '';
  const valid = verifyPassword(password, activeHash);
  if (!valid) {
    await recordFailedLogin(ipKey);
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  await clearLoginFailures(ipKey);
  const token = createSessionToken(configuredEmail);
  setSessionCookie(req, res, token);

  return res.status(200).json({
    authenticated: true,
    email: configuredEmail,
  });
}
