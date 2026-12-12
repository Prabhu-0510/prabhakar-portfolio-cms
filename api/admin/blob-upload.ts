import type { VercelRequest, VercelResponse } from '@vercel/node';
import { put } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { requireAdminSession, setNoStoreHeaders } from '../_lib/security.js';
import { MAX_UPLOAD_SIZE_BYTES, sanitizeFileName } from '../_lib/documentValidation.js';

const DIRECT_UPLOAD_MAX_BYTES = 4 * 1024 * 1024; // 4 MB (under Vercel Function payload cap)

async function readRawRequestBuffer(req: VercelRequest, maxBytes: number): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > maxBytes) throw new Error('PAYLOAD_TOO_LARGE');
    return req.body;
  }
  if (req.body instanceof Uint8Array) {
    if (req.body.byteLength > maxBytes) throw new Error('PAYLOAD_TOO_LARGE');
    return Buffer.from(req.body);
  }
  if (typeof req.body === 'string' && req.body.length > 0) {
    const buf = Buffer.from(req.body, 'binary');
    if (buf.length > maxBytes) throw new Error('PAYLOAD_TOO_LARGE');
    return buf;
  }

  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

function isPdfBuffer(buffer: Buffer): boolean {
  return (
    buffer.length >= 5 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  );
}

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

  const contentType = String(req.headers['content-type'] || '').toLowerCase();

  // Fast, reliable direct server-side upload path for PDFs <= 4 MB
  if (contentType.startsWith('application/pdf')) {
    const session = requireAdminSession(req, res);
    if (!session) return;

    try {
      const buffer = await readRawRequestBuffer(req, DIRECT_UPLOAD_MAX_BYTES);
      if (buffer.length === 0) {
        return res.status(400).json({ error: 'Empty PDF upload payload.' });
      }
      if (!isPdfBuffer(buffer)) {
        return res.status(400).json({ error: 'Invalid PDF file header. Only valid PDFs are allowed.' });
      }

      const rawHeaderName = req.headers['x-file-name'];
      const headerName = typeof rawHeaderName === 'string' ? rawHeaderName : 'document.pdf';
      let decodedName = headerName;
      try {
        decodedName = decodeURIComponent(headerName);
      } catch {
        // Keep raw header name if not URI-encoded
      }

      const safeName = sanitizeFileName(decodedName.endsWith('.pdf') ? decodedName : `${decodedName}.pdf`);
      const pathname = `portfolio-docs/${Date.now()}-${safeName}`;

      const blob = await put(pathname, buffer, {
        access: 'public',
        addRandomSuffix: true,
        contentType: 'application/pdf',
      });

      return res.status(200).json({
        url: blob.url,
        pathname: blob.pathname,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        return res.status(413).json({ error: 'Direct upload exceeds 4 MB limit.' });
      }
      const rawMessage =
        err instanceof Error && err.message ? err.message : 'Failed to store PDF in Vercel Blob.';
      const safeMessage = rawMessage.replace(/vercel_blob_[a-zA-Z0-9_-]+/g, '[redacted]');
      return res.status(500).json({ error: safeMessage });
    }
  }

  // Client token generation flow for larger PDFs (4 MB – 15 MB)
  const body = (req.body || {}) as HandleUploadBody;
  let adminEmail = 'admin';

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
