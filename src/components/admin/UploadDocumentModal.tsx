import React, { useEffect, useState } from 'react';
import { upload } from '@vercel/blob/client';
import {
  X,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORIES,
  PORTFOLIO_TARGETS,
  PortfolioDocumentRecord,
} from '@/types/documents';

interface UploadDocumentModalProps {
  isOpen: boolean;
  mode: 'create' | 'replace' | 'edit';
  existingDoc?: PortfolioDocumentRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const MAX_BYTES = 15 * 1024 * 1024;
const DIRECT_UPLOAD_LIMIT = 4 * 1024 * 1024;

function uploadPdfDirectViaServer(
  file: File,
  onProgress: (percent: number) => void
): Promise<{ url: string; pathname: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/blob-upload', true);
    xhr.withCredentials = true;
    xhr.timeout = 45000;
    xhr.setRequestHeader('Content-Type', 'application/pdf');
    xhr.setRequestHeader('x-file-name', encodeURIComponent(file.name));

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        // Reserve 90–100% for Vercel Blob server handoff
        const pct = Math.min(90, Math.round((event.loaded / event.total) * 90));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}') as {
          url?: string;
          pathname?: string;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && data.url && data.pathname) {
          onProgress(100);
          resolve({ url: data.url, pathname: data.pathname });
        } else {
          reject(new Error(data.error || `Upload failed with status ${xhr.status}.`));
        }
      } catch {
        reject(new Error(`Upload failed with status ${xhr.status}.`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading PDF.'));
    xhr.ontimeout = () => reject(new Error('Upload timed out. Please retry.'));
    xhr.send(file);
  });
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  mode,
  existingDoc,
  onClose,
  onSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(DOCUMENT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [portfolioTarget, setPortfolioTarget] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [allowDownload, setAllowDownload] = useState(true);
  const [changeNote, setChangeNote] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setUploadProgress(0);
    setFile(null);
    setChangeNote('');

    if (existingDoc && (mode === 'edit' || mode === 'replace')) {
      setTitle(existingDoc.title);
      setCategory(existingDoc.category);
      setDescription(existingDoc.description || '');
      setPortfolioTarget(existingDoc.portfolio_target || '');
      setIsPublished(existingDoc.is_published);
      setAllowDownload(existingDoc.allow_download);
      setPreviewUrl(existingDoc.blob_url);
    } else {
      setTitle('');
      setCategory(DOCUMENT_CATEGORIES[0]);
      setDescription('');
      setPortfolioTarget('');
      setIsPublished(false);
      setAllowDownload(true);
      setPreviewUrl(null);
    }
  }, [isOpen, mode, existingDoc]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (selected: File | null) => {
    setError(null);
    if (!selected) {
      setFile(null);
      return;
    }

    if (!selected.name.toLowerCase().endsWith('.pdf') || selected.type !== 'application/pdf') {
      setError('Invalid file type. Only .pdf files (application/pdf) are allowed.');
      return;
    }

    if (selected.size <= 0 || selected.size > MAX_BYTES) {
      setError('File size must be between 1 byte and 15 MB.');
      return;
    }

    setFile(selected);
    if (!title.trim() && mode === 'create') {
      setTitle(selected.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' '));
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Document title is required.');
      return;
    }

    if ((mode === 'create' || mode === 'replace') && !file) {
      setError('Please select a valid PDF file first.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'edit' && existingDoc) {
        const res = await fetch('/api/admin/documents', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: existingDoc.id,
            action: 'update_metadata',
            title: title.trim(),
            category,
            description: description.trim(),
            portfolioTarget: portfolioTarget || null,
            allowDownload,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || 'Failed to update metadata.');
        onSuccess(`Updated metadata for "${title.trim()}".`);
        onClose();
        return;
      }

      if (!file) return;

      let blob: { url: string; pathname: string };

      if (file.size <= DIRECT_UPLOAD_LIMIT) {
        blob = await uploadPdfDirectViaServer(file, setUploadProgress);
      } else {
        // Client upload for larger PDFs (4–15 MB); omit streaming progress to avoid browser ReadableStream/duplex stalls
        setUploadProgress(25);
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-');
        const uniquePathname = `portfolio-docs/${Date.now()}-${safeName}`;
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 60000);
        try {
          blob = await upload(uniquePathname, file, {
            access: 'public',
            handleUploadUrl: '/api/admin/blob-upload',
            abortSignal: controller.signal,
          });
          setUploadProgress(100);
        } finally {
          window.clearTimeout(timeoutId);
        }
      }

      if (mode === 'replace' && existingDoc) {
        const res = await fetch('/api/admin/documents', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: existingDoc.id,
            action: 'replace_file',
            blobUrl: blob.url,
            blobPathname: blob.pathname,
            fileName: file.name,
            mimeType: file.type,
            fileSize: file.size,
            changeNote: changeNote.trim(),
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(data.error || 'Failed to commit replacement.');
        onSuccess(`Replaced "${existingDoc.title}" (previous version preserved).`);
        onClose();
        return;
      }

      // Create new document record
      const res = await fetch('/api/admin/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          portfolioTarget: portfolioTarget || null,
          blobUrl: blob.url,
          blobPathname: blob.pathname,
          fileName: file.name,
          mimeType: file.type,
          fileSize: file.size,
          isPublished,
          isPublic: isPublished,
          allowDownload,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to save document record.');

      onSuccess(
        `Uploaded "${title.trim()}"${isPublished ? ' and published to portfolio.' : ' as draft.'}`
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-surface-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <UploadCloud className="h-5 w-5 text-accent-secondary" />
            <h2 className="font-heading text-lg font-bold text-text-primary">
              {mode === 'create'
                ? 'Upload New Document'
                : mode === 'replace'
                ? `Replace Document — ${existingDoc?.title}`
                : `Edit Metadata — ${existingDoc?.title}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-surface-border bg-surface-muted p-1.5 text-text-secondary hover:text-text-primary cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          <div className="lg:col-span-7 space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {(mode === 'create' || mode === 'replace') && (
              <div>
                <label className="block font-mono text-xs uppercase text-text-muted mb-1.5">
                  Select PDF File (Max 15 MB)
                </label>
                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-surface-border bg-background/60 p-5 text-center hover:border-accent-secondary/60 cursor-pointer transition-colors">
                  <FileText className="h-7 w-7 text-accent-secondary mb-2" />
                  <span className="text-xs font-semibold text-text-primary">
                    {file ? file.name : 'Click to choose a PDF file'}
                  </span>
                  <span className="mt-1 font-mono text-[11px] text-text-muted">
                    {file
                      ? `${(file.size / 1024).toFixed(1)} KB • application/pdf`
                      : 'Validated on client and server (.pdf only)'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            )}

            {mode !== 'replace' && (
              <>
                <div>
                  <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                    Document Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Prabhakar A — Official Resume"
                    className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                    >
                      {DOCUMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                      Portfolio Integration Slot
                    </label>
                    <select
                      value={portfolioTarget}
                      onChange={(e) => setPortfolioTarget(e.target.value)}
                      className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                    >
                      {PORTFOLIO_TARGETS.map((target) => (
                        <option key={target.value || 'none'} value={target.value}>
                          {target.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description shown in document metadata..."
                    className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1 font-mono text-xs">
                  {mode === 'create' && (
                    <label className="inline-flex items-center gap-2 cursor-pointer text-text-secondary">
                      <input
                        type="checkbox"
                        checked={isPublished}
                        onChange={(e) => setIsPublished(e.target.checked)}
                        className="accent-cyan-400"
                      />
                      <span>Publish immediately to public portfolio</span>
                    </label>
                  )}

                  <label className="inline-flex items-center gap-2 cursor-pointer text-text-secondary">
                    <input
                      type="checkbox"
                      checked={allowDownload}
                      onChange={(e) => setAllowDownload(e.target.checked)}
                      className="accent-violet-500"
                    />
                    <span>Allow visitor download</span>
                  </label>
                </div>
              </>
            )}

            {mode === 'replace' && (
              <div>
                <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                  Version Change Note
                </label>
                <input
                  type="text"
                  value={changeNote}
                  onChange={(e) => setChangeNote(e.target.value)}
                  placeholder="e.g., Updated GPA and latest internship"
                  className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                />
                <p className="mt-1.5 font-mono text-[11px] text-text-muted">
                  Previous version (v{existingDoc?.version_number}) will be preserved in version
                  history. Active published file stays intact if upload fails.
                </p>
              </div>
            )}

            {submitting && (mode === 'create' || mode === 'replace') && (
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-xs text-accent-secondary">
                  <span>
                    {uploadProgress < 100
                      ? 'Uploading PDF to Vercel Blob...'
                      : 'Saving document record...'}
                  </span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-surface-border">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="btn-secondary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {mode === 'create'
                        ? isPublished
                          ? 'Upload & Publish'
                          : 'Save as Draft'
                        : mode === 'replace'
                        ? 'Confirm Replacement'
                        : 'Save Changes'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Live PDF Preview */}
          <div className="lg:col-span-5 flex flex-col rounded-xl border border-surface-border bg-background/80 p-3">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-border font-mono text-xs text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-accent-secondary" />
                PDF Preview
              </span>
              {file && <span className="text-emerald-400">Ready</span>}
            </div>
            {previewUrl ? (
              <iframe
                title="PDF Preview"
                src={previewUrl}
                className="w-full h-[360px] rounded-lg border border-surface-border bg-surface"
              />
            ) : (
              <div className="flex flex-1 min-h-[300px] items-center justify-center text-center p-4 font-mono text-xs text-text-muted">
                Select a PDF file to inspect its live preview before saving.
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
