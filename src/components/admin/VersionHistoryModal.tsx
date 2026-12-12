import React, { useState } from 'react';
import { X, History, RotateCcw, Eye, Loader2 } from 'lucide-react';
import { DocumentVersionRecord, PortfolioDocumentRecord } from '@/types/documents';

interface VersionHistoryModalProps {
  document: PortfolioDocumentRecord | null;
  versions: DocumentVersionRecord[];
  onClose: () => void;
  onRestore: (docId: string, versionId: string) => Promise<void>;
  onPreviewUrl: (title: string, url: string) => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  document,
  versions,
  onClose,
  onRestore,
  onPreviewUrl,
}) => {
  const [restoringId, setRestoringId] = useState<string | null>(null);

  if (!document) return null;

  const handleRestore = async (versionId: string) => {
    setRestoringId(versionId);
    try {
      await onRestore(document.id, versionId);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-surface-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-accent-secondary" />
            <div>
              <h2 className="font-heading text-base font-bold text-text-primary">
                Version History — {document.title}
              </h2>
              <p className="font-mono text-[11px] text-text-muted">
                Active version: v{document.version_number}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-surface-border bg-surface-muted p-1.5 text-text-secondary hover:text-text-primary cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {versions.length === 0 ? (
            <p className="font-mono text-xs text-text-muted text-center py-6">
              No version history recorded yet.
            </p>
          ) : (
            versions.map((ver) => {
              const isCurrent = ver.version_number === document.version_number;
              return (
                <div
                  key={ver.id}
                  className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isCurrent
                      ? 'border-accent-secondary/50 bg-accent-secondary/5'
                      : 'border-surface-border bg-background/60'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="rounded bg-accent-primary/20 px-2 py-0.5 font-bold text-accent-primary">
                        v{ver.version_number}
                      </span>
                      {isCurrent && (
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                          Active
                        </span>
                      )}
                      <span className="text-text-muted">
                        {(ver.file_size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-text-primary">{ver.file_name}</p>
                    <p className="font-mono text-[11px] text-text-muted">
                      {ver.change_note || 'Uploaded version'} &bull;{' '}
                      {new Date(ver.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreviewUrl(`${document.title} (v${ver.version_number})`, ver.blob_url)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border bg-surface px-3 py-1.5 font-mono text-xs text-text-secondary hover:border-accent-secondary/50 hover:text-accent-secondary cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>

                    {!isCurrent && (
                      <button
                        type="button"
                        disabled={restoringId === ver.id}
                        onClick={() => handleRestore(ver.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-accent-primary/50 bg-accent-primary/15 px-3 py-1.5 font-mono text-xs text-accent-primary hover:bg-accent-primary hover:text-white cursor-pointer disabled:opacity-50"
                      >
                        {restoringId === ver.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5" />
                        )}
                        <span>Restore</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
