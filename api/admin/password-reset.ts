import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, isSupabaseConfigured } from '../_lib/supabaseAdmin.js';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  getAdminEmail,
  getClientIpKey,
  hashPassword,
  isAdminAuthConfigured,
  recordFailedLogin,
  setNoStoreHeaders,
  verifyCsrfOrigin,
} from '../_lib/security.js';

function resolveSafeResetBaseUrl(req: VercelRequest): string | null {
  const configuredProdHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (configuredProdHost && /^[a-zA-Z0-9.-]+$/.test(configuredProdHost)) {
    return `https://${configuredProdHost}`;
  }

  const host = req.headers.host || '';
  if (!/^[a-zA-Z0-9.-]+(:\d+)?$/.test(host)) {
    return null;
  }
  const proto = req.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https';
  return `${proto}://${host}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!verifyCsrfOrigin(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  if (!isAdminAuthConfigured() || !isSupabaseConfigured()) {
    return res.status(503).json({ error: 'Authentication or database is not configured.' });
  }

  const ipKey = getClientIpKey(req);
  const rateCheck = await checkLoginRateLimit(ipKey);
  if (rateCheck.blocked) {
    return res.status(429).json({
      error: `Too many attempts. Try again in ${rateCheck.retryAfterMinutes} minute(s).`,
    });
  }

  const body = (req.body || {}) as {
    action?: 'request' | 'confirm';
    email?: string;
    token?: string;
    newPassword?: string;
  };

  const configuredEmail = getAdminEmail();
  const supabase = getSupabaseAdmin();

  if (body.action === 'request') {
    const resendKey = process.env.RESEND_API_KEY;
    const resendFrom = process.env.RESEND_FROM_EMAIL;
    if (!resendKey || !resendFrom) {
      return res.status(503).json({
        error:
          'Automated password reset email is not configured (set RESEND_API_KEY and RESEND_FROM_EMAIL), or rotate ADMIN_PASSWORD_HASH directly in Vercel Environment Variables.',
      });
    }

    const submittedEmail = (body.email || '').trim().toLowerCase();
    // Always return generic confirmation to prevent account enumeration
    if (submittedEmail !== configuredEmail) {
      await recordFailedLogin(ipKey);
      return res.status(200).json({
        ok: true,
        message:
          'If that email matches the configured administrator account and email delivery is enabled, a reset link has been sent.',
      });
    }

    const baseUrl = resolveSafeResetBaseUrl(req);
    if (!baseUrl) {
      return res.status(400).json({ error: 'Invalid request host header.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await supabase.from('admin_password_resets').insert({
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    const resetUrl = `${baseUrl}/admin?resetToken=${rawToken}`;

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: resendFrom,
        to: [configuredEmail],
        subject: 'Portfolio Admin Password Reset',
        text: `Use this single-use link within 15 minutes to reset your portfolio admin password:\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
      }),
    });

    if (!emailRes.ok) {
      return res.status(502).json({ error: 'Failed to dispatch password reset email.' });
    }

    return res.status(200).json({
      ok: true,
      message:
        'If that email matches the configured administrator account, a reset link has been sent.',
    });
  }

  if (body.action === 'confirm') {
    const rawToken = (body.token || '').trim();
    const newPassword = body.newPassword || '';
    if (!rawToken || newPassword.length < 12) {
      return res.status(400).json({
        error: 'A valid reset token and a new password of at least 12 characters are required.',
      });
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const nowIso = new Date().toISOString();
    const { data: consumedRow } = await supabase
      .from('admin_password_resets')
      .update({ used_at: nowIso })
      .eq('token_hash', tokenHash)
      .is('used_at', null)
      .gt('expires_at', nowIso)
      .select('token_hash')
      .maybeSingle();

    if (!consumedRow) {
      await recordFailedLogin(ipKey);
      return res.status(400).json({ error: 'Reset token is invalid or expired.' });
    }

    const newHash = hashPassword(newPassword);
    await supabase.from('admin_credentials').upsert({
      email: configuredEmail,
      password_hash: newHash,
      updated_at: nowIso,
    });

    await clearLoginFailures(ipKey);
    return res.status(200).json({
      ok: true,
      message: 'Administrator password updated. You can now log in with your new password.',
    });
  }

  return res.status(400).json({ error: 'Invalid password reset action.' });
}
