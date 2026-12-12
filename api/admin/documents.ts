import type { VercelRequest, VercelResponse } from '@vercel/node';
import { del } from '@vercel/blob';
import { getSupabaseAdmin, isSupabaseConfigured } from '../_lib/supabaseAdmin.js';
import { requireAdminSession } from '../_lib/security.js';
import {
  isValidCategory,
  sanitizeFileName,
  sanitizeSlug,
  validateBlobReference,
  validatePdfMetadata,
} from '../_lib/documentValidation.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const session = requireAdminSession(req, res);
  if (!session) return;

  if (!isSupabaseConfigured()) {
    return res.status(503).json({ error: 'Supabase database is not configured.' });
  }

  const supabase = getSupabaseAdmin();
  const method = (req.method || 'GET').toUpperCase();

  try {
    if (method === 'GET') {
      const [{ data: docs, error: docsErr }, { data: versions }, { data: activity }] =
        await Promise.all([
          supabase
            .from('portfolio_documents')
            .select('*')
            .order('updated_at', { ascending: false }),
          supabase
            .from('document_versions')
            .select('*')
            .order('version_number', { ascending: false }),
          supabase
            .from('document_activity_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20),
        ]);

      if (docsErr) {
        return res.status(500).json({ error: 'Failed to load documents.' });
      }

      const documents = docs ?? [];
      const stats = {
        total: documents.length,
        published: documents.filter((d) => d.is_published).length,
        drafts: documents.filter((d) => !d.is_published).length,
        totalVersions: (versions ?? []).length,
      };

      return res.status(200).json({
        documents,
        versions: versions ?? [],
        activity: activity ?? [],
        stats,
      });
    }

    if (method === 'POST') {
      const body = (req.body || {}) as {
        title?: string;
        slug?: string;
        description?: string;
        category?: string;
        portfolioTarget?: string | null;
        blobUrl?: string;
        blobPathname?: string;
        fileName?: string;
        mimeType?: string;
        fileSize?: number;
        isPublished?: boolean;
        isPublic?: boolean;
        allowDownload?: boolean;
      };

      const title = (body.title || '').trim();
      const category = (body.category || '').trim();
      if (!title || !isValidCategory(category)) {
        return res.status(400).json({ error: 'Valid title and category are required.' });
      }

      const fileName = sanitizeFileName(body.fileName || 'document.pdf');
      const mimeType = body.mimeType || 'application/pdf';
      const fileSize = Number(body.fileSize || 0);
      const validationError = validatePdfMetadata(fileName, mimeType, fileSize);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      if (!body.blobUrl || !body.blobPathname) {
        return res.status(400).json({ error: 'Uploaded Blob reference is required.' });
      }
      const blobValidationError = validateBlobReference(body.blobUrl, body.blobPathname);
      if (blobValidationError) {
        return res.status(400).json({ error: blobValidationError });
      }

      const baseSlug = sanitizeSlug(body.slug || title) || `doc-${Date.now()}`;
      const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
      const isPublished = Boolean(body.isPublished);
      const isPublic = body.isPublic !== undefined ? Boolean(body.isPublic) : isPublished;

      const { data: created, error: insertErr } = await supabase
        .from('portfolio_documents')
        .insert({
          slug: uniqueSlug,
          title,
          description: (body.description || '').trim(),
          category,
          portfolio_target: body.portfolioTarget || null,
          blob_url: body.blobUrl,
          blob_pathname: body.blobPathname,
          file_name: fileName,
          mime_type: mimeType,
          file_size: fileSize,
          is_published: isPublished,
          is_public: isPublic,
          allow_download: body.allowDownload !== undefined ? Boolean(body.allowDownload) : true,
          version_number: 1,
        })
        .select('*')
        .single();

      if (insertErr || !created) {
        return res.status(500).json({ error: 'Failed to save document record.' });
      }

      await Promise.all([
        supabase.from('document_versions').insert({
          document_id: created.id,
          version_number: 1,
          blob_url: created.blob_url,
          blob_pathname: created.blob_pathname,
          file_name: created.file_name,
          mime_type: created.mime_type,
          file_size: created.file_size,
          change_note: 'Initial upload',
        }),
        supabase.from('document_activity_logs').insert({
          document_id: created.id,
          document_title: created.title,
          action: isPublished ? 'publish' : 'upload',
          details: `Uploaded v1 (${fileName})${isPublished ? ' and published' : ' as draft'}`,
        }),
      ]);

      return res.status(201).json({ document: created });
    }

    if (method === 'PATCH') {
      const body = (req.body || {}) as {
        id?: string;
        action?: 'update_metadata' | 'toggle_publish' | 'replace_file' | 'restore_version';
        title?: string;
        description?: string;
        category?: string;
        portfolioTarget?: string | null;
        isPublished?: boolean;
        isPublic?: boolean;
        allowDownload?: boolean;
        blobUrl?: string;
        blobPathname?: string;
        fileName?: string;
        mimeType?: string;
        fileSize?: number;
        changeNote?: string;
        versionId?: string;
      };

      if (!body.id) {
        return res.status(400).json({ error: 'Document ID is required.' });
      }

      const { data: existing, error: fetchErr } = await supabase
        .from('portfolio_documents')
        .select('*')
        .eq('id', body.id)
        .single();

      if (fetchErr || !existing) {
        return res.status(404).json({ error: 'Document not found.' });
      }

      if (body.action === 'toggle_publish') {
        const nextPublished = Boolean(body.isPublished);
        const nextPublic =
          body.isPublic !== undefined ? Boolean(body.isPublic) : nextPublished;

        const { data: updated, error: updErr } = await supabase
          .from('portfolio_documents')
          .update({
            is_published: nextPublished,
            is_public: nextPublic,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .select('*')
          .single();

        if (updErr || !updated) {
          return res.status(500).json({ error: 'Failed to update publication status.' });
        }

        await supabase.from('document_activity_logs').insert({
          document_id: updated.id,
          document_title: updated.title,
          action: nextPublished ? 'publish' : 'unpublish',
          details: nextPublished ? 'Published to live portfolio' : 'Moved to draft (unpublished)',
        });

        return res.status(200).json({ document: updated });
      }

      if (body.action === 'replace_file') {
        const fileName = sanitizeFileName(body.fileName || 'replacement.pdf');
        const mimeType = body.mimeType || 'application/pdf';
        const fileSize = Number(body.fileSize || 0);
        const validationError = validatePdfMetadata(fileName, mimeType, fileSize);
        if (validationError) {
          return res.status(400).json({ error: validationError });
        }
        if (!body.blobUrl || !body.blobPathname) {
          return res.status(400).json({ error: 'Replacement Blob URL and pathname are required.' });
        }
        const blobValidationError = validateBlobReference(body.blobUrl, body.blobPathname);
        if (blobValidationError) {
          return res.status(400).json({ error: blobValidationError });
        }

        const nextVersion = (existing.version_number || 1) + 1;

        const { data: updated, error: updErr } = await supabase
          .from('portfolio_documents')
          .update({
            blob_url: body.blobUrl,
            blob_pathname: body.blobPathname,
            file_name: fileName,
            mime_type: mimeType,
            file_size: fileSize,
            version_number: nextVersion,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .select('*')
          .single();

        if (updErr || !updated) {
          return res.status(500).json({ error: 'Failed to replace document file.' });
        }

        await Promise.all([
          supabase.from('document_versions').insert({
            document_id: updated.id,
            version_number: nextVersion,
            blob_url: body.blobUrl,
            blob_pathname: body.blobPathname,
            file_name: fileName,
            mime_type: mimeType,
            file_size: fileSize,
            change_note: (body.changeNote || '').trim() || `Replaced with ${fileName}`,
          }),
          supabase.from('document_activity_logs').insert({
            document_id: updated.id,
            document_title: updated.title,
            action: 'replace',
            details: `Replaced file with v${nextVersion} (${fileName}); previous v${existing.version_number} preserved`,
          }),
        ]);

        return res.status(200).json({ document: updated });
      }

      if (body.action === 'restore_version') {
        if (!body.versionId) {
          return res.status(400).json({ error: 'versionId is required.' });
        }
        const { data: targetVersion, error: verErr } = await supabase
          .from('document_versions')
          .select('*')
          .eq('id', body.versionId)
          .eq('document_id', existing.id)
          .single();

        if (verErr || !targetVersion) {
          return res.status(404).json({ error: 'Version record not found.' });
        }

        const nextVersion = (existing.version_number || 1) + 1;

        const { data: updated, error: updErr } = await supabase
          .from('portfolio_documents')
          .update({
            blob_url: targetVersion.blob_url,
            blob_pathname: targetVersion.blob_pathname,
            file_name: targetVersion.file_name,
            mime_type: targetVersion.mime_type,
            file_size: targetVersion.file_size,
            version_number: nextVersion,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .select('*')
          .single();

        if (updErr || !updated) {
          return res.status(500).json({ error: 'Failed to restore version.' });
        }

        await Promise.all([
          supabase.from('document_versions').insert({
            document_id: updated.id,
            version_number: nextVersion,
            blob_url: targetVersion.blob_url,
            blob_pathname: targetVersion.blob_pathname,
            file_name: targetVersion.file_name,
            mime_type: targetVersion.mime_type,
            file_size: targetVersion.file_size,
            change_note: `Restored from v${targetVersion.version_number}`,
          }),
          supabase.from('document_activity_logs').insert({
            document_id: updated.id,
            document_title: updated.title,
            action: 'restore',
            details: `Restored v${targetVersion.version_number} as v${nextVersion}`,
          }),
        ]);

        return res.status(200).json({ document: updated });
      }

      // Default: update_metadata
      const nextTitle = body.title !== undefined ? body.title.trim() : existing.title;
      const nextCategory = body.category !== undefined ? body.category.trim() : existing.category;
      if (!nextTitle || !isValidCategory(nextCategory)) {
        return res.status(400).json({ error: 'Valid title and category are required.' });
      }

      const { data: updated, error: updErr } = await supabase
        .from('portfolio_documents')
        .update({
          title: nextTitle,
          description:
            body.description !== undefined ? body.description.trim() : existing.description,
          category: nextCategory,
          portfolio_target:
            body.portfolioTarget !== undefined
              ? body.portfolioTarget
              : existing.portfolio_target,
          is_public:
            body.isPublic !== undefined ? Boolean(body.isPublic) : existing.is_public,
          allow_download:
            body.allowDownload !== undefined
              ? Boolean(body.allowDownload)
              : existing.allow_download,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select('*')
        .single();

      if (updErr || !updated) {
        return res.status(500).json({ error: 'Failed to update document metadata.' });
      }

      await supabase.from('document_activity_logs').insert({
        document_id: updated.id,
        document_title: updated.title,
        action: 'update',
        details: 'Updated metadata/category/visibility settings',
      });

      return res.status(200).json({ document: updated });
    }

    if (method === 'DELETE') {
      const id = (req.query.id as string) || (req.body as { id?: string } | undefined)?.id;
      if (!id) {
        return res.status(400).json({ error: 'Document ID is required.' });
      }

      const { data: existing } = await supabase
        .from('portfolio_documents')
        .select('id, title, blob_url')
        .eq('id', id)
        .single();

      if (!existing) {
        return res.status(404).json({ error: 'Document not found.' });
      }

      const { data: versions } = await supabase
        .from('document_versions')
        .select('blob_url')
        .eq('document_id', id);

      const blobUrls = Array.from(
        new Set([existing.blob_url, ...(versions ?? []).map((v) => v.blob_url)].filter(Boolean))
      );

      if (process.env.BLOB_READ_WRITE_TOKEN && blobUrls.length > 0) {
        try {
          await del(blobUrls);
        } catch {
          // Continue DB deletion even if a blob was already removed
        }
      }

      await supabase.from('portfolio_documents').delete().eq('id', id);
      await supabase.from('document_activity_logs').insert({
        document_id: null,
        document_title: existing.title,
        action: 'delete',
        details: `Deleted document and ${blobUrls.length} stored file reference(s)`,
      });

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch {
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
