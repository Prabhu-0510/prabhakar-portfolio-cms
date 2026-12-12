export const DOCUMENT_CATEGORIES = [
  'Resume',
  'Education certificates',
  'Academic documents',
  'Internship certificates',
  'Experience documents',
  'Project reports',
  'Research papers',
  'Other documents',
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const MAX_UPLOAD_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_MIME_TYPES = ['application/pdf'] as const;

export function isValidCategory(value: string): value is DocumentCategory {
  return (DOCUMENT_CATEGORIES as readonly string[]).includes(value);
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function sanitizeFileName(fileName: string): string {
  const base = fileName.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-');
  return base.slice(0, 100) || 'document.pdf';
}

export function validatePdfMetadata(
  fileName: string,
  mimeType: string,
  fileSize: number
): string | null {
  const lower = fileName.toLowerCase();
  if (!lower.endsWith('.pdf')) {
    return 'Only .pdf files are permitted.';
  }
  if (mimeType !== 'application/pdf') {
    return 'Invalid MIME type. Only application/pdf is allowed.';
  }
  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    return 'File size must be greater than 0 bytes.';
  }
  if (fileSize > MAX_UPLOAD_SIZE_BYTES) {
    return 'File exceeds the 15 MB maximum upload limit.';
  }
  return null;
}

export function validateBlobReference(blobUrl: string, blobPathname: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(blobUrl);
  } catch {
    return 'Invalid Blob URL format.';
  }

  if (parsed.protocol !== 'https:') {
    return 'Blob URL must use HTTPS.';
  }

  const host = parsed.hostname.toLowerCase();
  if (!host.endsWith('.blob.vercel-storage.com') && host !== 'blob.vercel-storage.com') {
    return 'Untrusted Blob storage host.';
  }

  const trimmedPath = blobPathname.trim();
  if (
    !trimmedPath ||
    trimmedPath.startsWith('/') ||
    trimmedPath.includes('..') ||
    trimmedPath.includes('\\')
  ) {
    return 'Invalid Blob pathname.';
  }

  return null;
}
