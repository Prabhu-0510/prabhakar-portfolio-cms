import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { requireAdminSession } from '../_lib/security.js';
import { MAX_UPLOAD_SIZE_BYTES } from '../_lib/documentValidation.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({
      error: 'Vercel Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN).',
    });
  }

  const session = requireAdminSession(req, res);
  if (!session) return;

  try {
    const body = req.body as HandleUploadBody;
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
            adminEmail: session.email,
          }),
        };
      },
      onUploadCompleted: async () => {
        // Document metadata & version records are committed explicitly via /api/admin/documents
      },
    });

    return res.status(200).json(jsonResponse);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to authorize upload.';
    return res.status(400).json({ error: message });
  }
}
