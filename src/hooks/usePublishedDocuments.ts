import { useState, useEffect, useCallback } from 'react';
import { PortfolioDocumentRecord } from '@/types/documents';
import { DocumentSlot } from '@/types/portfolio';

export function usePublishedDocuments() {
  const [documents, setDocuments] = useState<PortfolioDocumentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchPublished = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/documents?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const json = (await res.json()) as { documents?: PortfolioDocumentRecord[] };
      if (Array.isArray(json.documents)) {
        setDocuments(json.documents);
      }
    } catch {
      // Static fallback remains active when API is unavailable in pure static mode
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPublished();
  }, [fetchPublished]);

  const resumeDocument =
    documents.find((d) => d.portfolio_target === 'resume') ||
    documents.find((d) => d.category === 'Resume') ||
    null;

  const getDocsForTarget = useCallback(
    (target: string): DocumentSlot[] =>
      documents
        .filter((d) => d.portfolio_target === target)
        .map((d) => ({
          id: `cms-${d.id}`,
          title: d.title,
          category: 'Academic documents' as unknown as DocumentSlot['category'],
          filePath: d.blob_url,
          fileType: 'pdf',
          uploaded: true,
          description: d.description || `${d.category} (v${d.version_number})`,
          allowDownload: d.allow_download,
        })),
    [documents]
  );

  const getDocsByCategory = useCallback(
    (categories: string[]): DocumentSlot[] =>
      documents
        .filter((d) => categories.includes(d.category))
        .map((d) => ({
          id: `cms-${d.id}`,
          title: d.title,
          category: 'Academic documents' as unknown as DocumentSlot['category'],
          filePath: d.blob_url,
          fileType: 'pdf',
          uploaded: true,
          description: d.description || `${d.category} (v${d.version_number})`,
          allowDownload: d.allow_download,
        })),
    [documents]
  );

  return {
    documents,
    loading,
    resumeDocument,
    getDocsForTarget,
    getDocsByCategory,
    refresh: fetchPublished,
  };
}
