-- Admin log table for contact form submissions.
--
-- Naming convention: `admin_*` tables hold admin/ops data (contact
-- submissions, chatbot sessions, error logs), as distinct from `rag_*`
-- tables used by the pgvector-backed RAG chatbot. See CLAUDE.md.
--
-- Writes to this table come exclusively from the Next.js API route at
-- app/api/contact/route.ts, using the Supabase SERVICE ROLE key on the
-- server. The anon key is never used for this table, and no client-side
-- code should ever read or write it directly - RLS below intentionally
-- allows no anon/authenticated access at all; only the service role
-- (which bypasses RLS) can reach this table.

create table if not exists admin_contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);

alter table admin_contact_submissions enable row level security;

-- No policies are defined on purpose: with RLS enabled and zero policies,
-- the anon and authenticated roles have no access whatsoever. Only the
-- service role (used server-side only) can read or write, since it
-- bypasses RLS entirely.
