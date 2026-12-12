import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isSupabaseConfigured } from './_lib/supabaseAdmin.js';
import { isAdminAuthConfigured } from './_lib/security.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(200).json({
    ok: true,
    configured: {
      database: isSupabaseConfigured(),
      blobStorage: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      adminAuth: isAdminAuthConfigured(),
      passwordResetEmail: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL),
    },
  });
}
