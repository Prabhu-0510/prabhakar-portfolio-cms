import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { requireAdminSession, setNoStoreHeaders } from '../_lib/security.js';
import { MAX_UPLOAD_SIZE_BYTES } from '../_lib/documentValidation.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({
      error: 'Vercel Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN).',
    });
  }

  const body = (req.body || {}) as HandleUploadBody;
  let adminEmail = 'admin';

  // Only require browser session cookie for client-token generation.
  // `blob.upload-completed` callbacks come from Vercel Blob servers and are
  // authenticated cryptographically via `x-vercel-signature` inside `handleUpload`.
  if (body.type !== 'blob.upload-completed') {
    const session = requireAdminSession(req, res);
    if (!session) return;
    adminEmail = session.email;
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.toLowerCase().endsWith('.pdf')) {
          throw new Error('Only .pdf files are allowed.');
        }

        return {
          allowedContentTypes: ['application/pdf'],
          maximumSizeInBytes: MAX_UPLOAD_SIZE_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            adminEmail,
          }),
        };
      },
    });

    return res.status(200).json(jsonResponse);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to authorize upload.';
    return res.status(400).json({ error: message });
  }
}
