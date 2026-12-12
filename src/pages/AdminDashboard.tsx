import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  LogOut,
  Plus,
  Search,
  FileText,
  CheckCircle2,
  Clock,
  History,
  Eye,
  Edit3,
  RefreshCw,
  Trash2,
  Globe,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  Loader2,
  Activity,
  KeyRound,
} from 'lucide-react';
import {
  AdminDashboardStats,
  DOCUMENT_CATEGORIES,
  DocumentActivityRecord,
  DocumentVersionRecord,
  PortfolioDocumentRecord,
} from '@/types/documents';
import { UploadDocumentModal } from '@/components/admin/UploadDocumentModal';
import { VersionHistoryModal } from '@/components/admin/VersionHistoryModal';
import { AcademicDocumentViewer } from '@/components/AcademicDocumentViewer';
import { DocumentSlot, ViewableDocumentGroup } from '@/types/portfolio';

interface HealthStatus {
  configured: {
    database: boolean;
    blobStorage: boolean;
    adminAuth: boolean;
    passwordResetEmail: boolean;
  };
}

export const AdminDashboard: React.FC = () => {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthStatus['configured'] | null>(null);

  // Login / Reset state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState<'none' | 'request' | 'confirm'>('none');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  // Dashboard state
  const [documents, setDocuments] = useState<PortfolioDocumentRecord[]>([]);
  const [versions, setVersions] = useState<DocumentVersionRecord[]>([]);
  const [activity, setActivity] = useState<DocumentActivityRecord[]>([]);
  const [stats, setStats] = useState<AdminDashboardStats>({
    total: 0,
    published: 0,
    drafts: 0,
    totalVersions: 0,
  });
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  // Modals
  const [uploadModal, setUploadModal] = useState<{
    isOpen: boolean;
    mode: 'create' | 'replace' | 'edit';
    doc: PortfolioDocumentRecord | null;
  }>({ isOpen: false, mode: 'create', doc: null });

  const [historyDoc, setHistoryDoc] = useState<PortfolioDocumentRecord | null>(null);
  const [previewModal, setPreviewModal] = useState<ViewableDocumentGroup | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tok = params.get('resetToken');
    if (tok) {
      setResetToken(tok);
      setResetMode('confirm');
    }
  }, []);

  const checkAuthAndHealth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const [authRes, healthRes] = await Promise.all([
        fetch('/api/admin/auth'),
        fetch('/api/health'),
      ]);

      if (healthRes.ok) {
        const hJson = (await healthRes.json()) as HealthStatus;
        setHealth(hJson.configured);
      }

      if (authRes.ok) {
        const aJson = (await authRes.json()) as {
          authenticated?: boolean;
          email?: string;
        };
        setAuthenticated(Boolean(aJson.authenticated));
        setAdminEmail(aJson.email || null);
      }
    } catch {
      setAuthError('Unable to reach server API endpoints.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const fetchDocuments = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const res = await fetch('/api/admin/documents');
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        documents?: PortfolioDocumentRecord[];
        versions?: DocumentVersionRecord[];
        activity?: DocumentActivityRecord[];
        stats?: AdminDashboardStats;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Failed to load documents.');
      setDocuments(data.documents ?? []);
      setVersions(data.versions ?? []);
      setActivity(data.activity ?? []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    void checkAuthAndHealth();
  }, [checkAuthAndHealth]);

  useEffect(() => {
    if (authenticated) {
      void fetchDocuments();
    }
  }, [authenticated, fetchDocuments]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });
      const data = (await res.json()) as { authenticated?: boolean; email?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Login failed.');
      setAuthenticated(true);
      setAdminEmail(data.email || emailInput);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setAdminEmail(null);
    setDocuments([]);
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setResetMessage(null);
    setAuthSubmitting(true);
    try {
      const payload =
        resetMode === 'request'
          ? { action: 'request', email: emailInput }
          : { action: 'confirm', token: resetToken, newPassword };
      const res = await fetch('/api/admin/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Password reset failed.');
      setResetMessage(data.message || 'Success.');
      if (resetMode === 'confirm') {
        setResetMode('none');
        setNewPassword('');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleTogglePublish = async (doc: PortfolioDocumentRecord) => {
    const nextPublished = !doc.is_published;
    try {
      const res = await fetch('/api/admin/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: doc.id,
          action: 'toggle_publish',
          isPublished: nextPublished,
          isPublic: nextPublished,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');
      showToast(
        'success',
        nextPublished
          ? `"${doc.title}" is now live on the public portfolio.`
          : `"${doc.title}" moved to drafts.`
      );
      await fetchDocuments();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (doc: PortfolioDocumentRecord) => {
    if (!window.confirm(`Permanently delete "${doc.title}" and all its stored versions?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/documents?id=${encodeURIComponent(doc.id)}`, {
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      showToast('success', `Deleted "${doc.title}".`);
      await fetchDocuments();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleRestoreVersion = async (docId: string, versionId: string) => {
    try {
      const res = await fetch('/api/admin/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: docId,
          action: 'restore_version',
          versionId,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Restore failed.');
      showToast('success', 'Restored selected version as active document.');
      setHistoryDoc(null);
      await fetchDocuments();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Restore failed.');
    }
  };

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesCategory = categoryFilter === 'All' || doc.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && doc.is_published) ||
        (statusFilter === 'draft' && !doc.is_published);
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.file_name.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q);
      return matchesCategory && matchesStatus && matchesQuery;
    });
  }, [documents, categoryFilter, statusFilter, searchQuery]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background text-text-primary flex items-center justify-center font-mono text-xs">
        <Loader2 className="h-5 w-5 animate-spin text-accent-secondary mr-2" />
        Verifying administrator session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-background text-text-primary bg-procedural-grid flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-surface-border bg-surface p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-surface-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent-secondary/40 bg-background font-mono text-xs font-bold text-accent-secondary">
                PA
              </div>
              <div>
                <h1 className="font-heading text-base font-bold text-text-primary">
                  Document CMS — Admin
                </h1>
                <p className="font-mono text-[11px] text-text-muted">
                  Single-Administrator Access Only
                </p>
              </div>
            </div>
            <Lock className="h-5 w-5 text-accent-primary" />
          </div>

          {health && (!health.database || !health.blobStorage || !health.adminAuth) && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 space-y-1">
              <p className="font-mono font-semibold flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Environment Setup Pending
              </p>
              <p className="text-[11px] leading-relaxed text-amber-100/90">
                Missing:{' '}
                {!health.adminAuth && 'ADMIN_EMAIL / ADMIN_PASSWORD_HASH / ADMIN_SESSION_SECRET • '}
                {!health.database && 'SUPABASE_URL / SUPABASE_SECRET_KEY • '}
                {!health.blobStorage && 'BLOB_READ_WRITE_TOKEN'}
              </p>
            </div>
          )}

          {authError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {resetMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{resetMessage}</span>
            </div>
          )}

          {resetMode === 'none' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="admin@domain.com"
                  className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full btn-primary py-2.5 cursor-pointer disabled:opacity-60"
              >
                {authSubmitting ? 'Authenticating...' : 'Sign In to Document Manager'}
              </button>

              <div className="flex items-center justify-between pt-2 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setResetMode('request');
                  }}
                  className="inline-flex items-center gap-1 text-accent-secondary hover:underline cursor-pointer"
                >
                  <KeyRound className="h-3 w-3" />
                  <span>Reset Password</span>
                </button>
                <a href="/" className="inline-flex items-center gap-1 text-text-muted hover:text-text-primary">
                  <ArrowLeft className="h-3 w-3" />
                  <span>Back to Portfolio</span>
                </a>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordReset} className="space-y-4">
              {resetMode === 'request' ? (
                <div>
                  <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter your provisioned admin email"
                    className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary focus:border-accent-secondary"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                      Reset Token
                    </label>
                    <input
                      type="text"
                      required
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 font-mono text-xs text-text-primary"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs uppercase text-text-muted mb-1">
                      New Password (min 12 characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={12}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-text-primary"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full btn-primary py-2.5 cursor-pointer"
              >
                {authSubmitting
                  ? 'Processing...'
                  : resetMode === 'request'
                  ? 'Send Reset Link'
                  : 'Confirm New Password'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetMode('none');
                  setAuthError(null);
                }}
                className="w-full font-mono text-xs text-text-muted hover:text-text-primary cursor-pointer"
              >
                Return to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-text-primary bg-procedural-grid">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-surface-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent-secondary/50 bg-surface font-mono text-xs font-bold text-accent-secondary">
              PA
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-text-primary">
                PORTFOLIO DOCUMENT MANAGER
              </p>
              <p className="font-mono text-[10px] text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                <span>{adminEmail}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              className="btn-secondary py-1.5 px-3 text-[11px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Portfolio</span>
            </a>
            <button
              type="button"
              onClick={() => setUploadModal({ isOpen: true, mode: 'create', doc: null })}
              className="btn-primary py-1.5 px-3 text-[11px] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Upload PDF</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-surface px-3 py-1.5 font-mono text-[11px] text-text-secondary hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {toast && (
          <div
            className={`rounded-xl border p-3.5 font-mono text-xs flex items-center justify-between ${
              toast.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            <span>{toast.text}</span>
          </div>
        )}

        {/* Overview Stat Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-surface-border bg-surface p-5 shadow-card">
            <p className="font-mono text-[11px] uppercase text-text-muted">Total Documents</p>
            <p className="mt-2 font-mono text-3xl font-extrabold text-text-primary">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-surface p-5 shadow-card">
            <p className="font-mono text-[11px] uppercase text-emerald-400">Published</p>
            <p className="mt-2 font-mono text-3xl font-extrabold text-emerald-300">
              {stats.published}
            </p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-surface p-5 shadow-card">
            <p className="font-mono text-[11px] uppercase text-amber-300">Drafts</p>
            <p className="mt-2 font-mono text-3xl font-extrabold text-amber-200">{stats.drafts}</p>
          </div>
          <div className="rounded-xl border border-accent-secondary/30 bg-surface p-5 shadow-card">
            <p className="font-mono text-[11px] uppercase text-accent-secondary">
              Stored Versions
            </p>
            <p className="mt-2 font-mono text-3xl font-extrabold text-accent-secondary">
              {stats.totalVersions}
            </p>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="rounded-xl border border-surface-border bg-surface p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, category, or filename..."
                className="w-full rounded-lg border border-surface-border bg-background pl-9 pr-3 py-2 text-xs text-text-primary focus:border-accent-secondary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              {(['all', 'published', 'draft'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-3 py-1.5 capitalize cursor-pointer ${
                    statusFilter === status
                      ? 'bg-accent-primary text-white font-semibold'
                      : 'border border-surface-border bg-background text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {status}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void fetchDocuments()}
                className="inline-flex items-center gap-1 rounded-md border border-surface-border bg-background px-3 py-1.5 text-text-secondary hover:text-accent-secondary cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingDocs ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 font-mono text-[11px]">
            {['All', ...DOCUMENT_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'border border-accent-secondary/50 bg-accent-secondary/15 text-accent-secondary font-semibold'
                    : 'border border-surface-border bg-background/60 text-text-muted hover:text-text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Main Grid: Documents List + Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Document List */}
          <div className="lg:col-span-8 space-y-4">
            {filteredDocuments.length === 0 ? (
              <div className="rounded-xl border border-surface-border bg-surface p-10 text-center space-y-3">
                <FileText className="h-8 w-8 text-text-muted mx-auto" />
                <p className="text-sm font-semibold text-text-primary">
                  No matching documents found
                </p>
                <p className="font-mono text-xs text-text-muted">
                  Upload a PDF document to manage Resume, Education, Experience, Project, or
                  Research files dynamically.
                </p>
              </div>
            ) : (
              filteredDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-surface-border bg-surface p-5 space-y-4 hover:border-accent-secondary/40 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                        <span className="rounded bg-accent-primary/15 px-2 py-0.5 font-semibold text-accent-primary">
                          {doc.category}
                        </span>
                        <span className="rounded border border-surface-border bg-background px-2 py-0.5 text-text-secondary">
                          v{doc.version_number}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-semibold ${
                            doc.is_published
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                              : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                          }`}
                        >
                          {doc.is_published ? (
                            <Globe className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {doc.is_published ? 'Published' : 'Draft'}
                        </span>
                        {doc.portfolio_target && (
                          <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-cyan-300">
                            Slot: {doc.portfolio_target}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-text-primary">{doc.title}</h3>
                      {doc.description && (
                        <p className="text-xs text-text-secondary leading-relaxed">
                          {doc.description}
                        </p>
                      )}
                      <p className="font-mono text-[11px] text-text-muted">
                        {doc.file_name} &bull; {(doc.file_size / 1024).toFixed(1)} KB &bull; Updated{' '}
                        {new Date(doc.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Action Toolbar */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-surface-border/60 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal({
                          id: `admin-preview-${doc.id}`,
                          groupLabel: `Admin Preview • ${doc.category}`,
                          title: doc.title,
                          subtitle: `${doc.file_name} (v${doc.version_number})`,
                          documents: [
                            {
                              id: doc.id,
                              title: doc.title,
                              category: 'Academic documents' as DocumentSlot['category'],
                              filePath: doc.blob_url,
                              fileType: 'pdf',
                              uploaded: true,
                              description: doc.description || doc.category,
                              allowDownload: doc.allow_download,
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-background px-2.5 py-1.5 text-text-secondary hover:border-accent-secondary/50 hover:text-accent-secondary cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(doc)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-background px-2.5 py-1.5 text-text-secondary hover:border-emerald-500/50 hover:text-emerald-300 cursor-pointer"
                    >
                      {doc.is_published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Globe className="h-3.5 w-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setUploadModal({ isOpen: true, mode: 'edit', doc })}
                      className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-background px-2.5 py-1.5 text-text-secondary hover:border-accent-primary/50 hover:text-accent-primary cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUploadModal({ isOpen: true, mode: 'replace', doc })}
                      className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-background px-2.5 py-1.5 text-text-secondary hover:border-accent-secondary/50 hover:text-accent-secondary cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Replace PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setHistoryDoc(doc)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-background px-2.5 py-1.5 text-text-secondary hover:border-accent-primary/50 hover:text-text-primary cursor-pointer"
                    >
                      <History className="h-3.5 w-3.5" />
                      <span>History</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(doc)}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Recent Activity Feed */}
          <aside className="lg:col-span-4 rounded-xl border border-surface-border bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3 font-mono text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-text-primary">
                <Activity className="h-4 w-4 text-accent-secondary" />
                Recent Document Activity
              </span>
            </div>

            {activity.length === 0 ? (
              <p className="font-mono text-xs text-text-muted py-4">No activity recorded yet.</p>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {activity.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-surface-border/70 bg-background/60 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="uppercase font-semibold text-accent-secondary">
                        {item.action}
                      </span>
                      <span className="text-text-muted">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-text-primary">{item.document_title}</p>
                    {item.details && (
                      <p className="text-[11px] text-text-muted">{item.details}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Upload / Replace / Edit Modal */}
      <UploadDocumentModal
        isOpen={uploadModal.isOpen}
        mode={uploadModal.mode}
        existingDoc={uploadModal.doc}
        onClose={() => setUploadModal({ isOpen: false, mode: 'create', doc: null })}
        onSuccess={(msg) => {
          showToast('success', msg);
          void fetchDocuments();
        }}
      />

      {/* Version History Modal */}
      <VersionHistoryModal
        document={historyDoc}
        versions={versions.filter((v) => v.document_id === historyDoc?.id)}
        onClose={() => setHistoryDoc(null)}
        onRestore={handleRestoreVersion}
        onPreviewUrl={(title, url) =>
          setPreviewModal({
            id: `admin-ver-preview-${historyDoc?.id ?? 'doc'}`,
            groupLabel: 'Admin Version Preview',
            title,
            subtitle: historyDoc?.file_name ?? 'Historical Version',
            documents: [
              {
                id: `ver-${title}`,
                title,
                category: 'Academic documents' as DocumentSlot['category'],
                filePath: url,
                fileType: 'pdf',
                uploaded: true,
                allowDownload: historyDoc?.allow_download ?? true,
              },
            ],
          })
        }
      />

      {/* Responsive PDF.js Preview Viewer */}
      <AcademicDocumentViewer
        documentGroup={previewModal}
        onClose={() => setPreviewModal(null)}
      />
    </div>
  );
};

export default AdminDashboard;
