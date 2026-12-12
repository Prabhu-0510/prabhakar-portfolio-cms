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

export const PORTFOLIO_TARGETS = [
  { value: '', label: 'General / Unassigned' },
  { value: 'resume', label: 'Resume Button (Navbar / Hero / About / Contact)' },
  { value: 'education:me', label: 'Education — 01 M.E. CSE' },
  { value: 'education:btech', label: 'Education — 02 B.Tech IT' },
  { value: 'education:diploma', label: 'Education — 03 Diploma (NTTF)' },
  { value: 'education:class-12', label: 'Education — 04 Class 12 (HSC)' },
  { value: 'education:class-10', label: 'Education — 05 Class 10 (SSLC)' },
  { value: 'experience:gradtwin-ml-intern', label: 'Experience — GradTwin ML Intern' },
  { value: 'experience:entrykode-fullstack-intern', label: 'Experience — EntryKode Full Stack Intern' },
  { value: 'experience:pearl-thoughts-frontend-intern', label: 'Experience — Pearl Thoughts Frontend Intern' },
  { value: 'project:newscat-framework', label: 'Project — NEWSCAT Case Study' },
  { value: 'research:atest', label: 'Research & Labs — ATEST / VISWASHIBΛ LΛBS' },
] as const;

export interface PortfolioDocumentRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: DocumentCategory;
  portfolio_target: string | null;
  blob_url: string;
  blob_pathname?: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  is_published: boolean;
  is_public: boolean;
  allow_download: boolean;
  version_number: number;
  created_at?: string;
  updated_at: string;
}

export interface DocumentVersionRecord {
  id: string;
  document_id: string;
  version_number: number;
  blob_url: string;
  blob_pathname: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  change_note: string;
  created_at: string;
}

export interface DocumentActivityRecord {
  id: string;
  document_id: string | null;
  document_title: string;
  action: 'upload' | 'replace' | 'update' | 'publish' | 'unpublish' | 'restore' | 'delete';
  details: string;
  created_at: string;
}

export interface AdminDashboardStats {
  total: number;
  published: number;
  drafts: number;
  totalVersions: number;
}
