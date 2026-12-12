-- Portfolio Document Management System — Supabase PostgreSQL Schema
-- Run this SQL in your Supabase SQL Editor before deploying /admin.

create extension if not exists pgcrypto;

create table if not exists public.portfolio_documents (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  category text not null check (
    category in (
      'Resume',
      'Education certificates',
      'Academic documents',
      'Internship certificates',
      'Experience documents',
      'Project reports',
      'Research papers',
      'Other documents'
    )
  ),
  portfolio_target text,
  blob_url text not null,
  blob_pathname text not null,
  file_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  is_published boolean not null default false,
  is_public boolean not null default false,
  allow_download boolean not null default true,
  version_number integer not null default 1 check (version_number >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_portfolio_documents_published
  on public.portfolio_documents (is_published, is_public, category);

create index if not exists idx_portfolio_documents_target
  on public.portfolio_documents (portfolio_target);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.portfolio_documents(id) on delete cascade,
  version_number integer not null check (version_number >= 1),
  blob_url text not null,
  blob_pathname text not null,
  file_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  change_note text not null default '',
  created_at timestamptz not null default now(),
  unique (document_id, version_number)
);

create index if not exists idx_document_versions_doc
  on public.document_versions (document_id, version_number desc);

create table if not exists public.document_activity_logs (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references public.portfolio_documents(id) on delete set null,
  document_title text not null,
  action text not null check (
    action in ('upload', 'replace', 'update', 'publish', 'unpublish', 'restore', 'delete')
  ),
  details text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_document_activity_created
  on public.document_activity_logs (created_at desc);

create table if not exists public.admin_login_attempts (
  ip_key text primary key,
  attempts integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_password_resets (
  token_hash text primary key,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_credentials (
  email text primary key,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security and lock down all tables to service_role only.
-- Never expose these tables to anon/authenticated client keys.
alter table public.portfolio_documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.document_activity_logs enable row level security;
alter table public.admin_login_attempts enable row level security;
alter table public.admin_password_resets enable row level security;
alter table public.admin_credentials enable row level security;
