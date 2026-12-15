-- ==============================================================================
-- HAQ PAKISTAN AI — MIGRATION 0001: NORMALIZED 23-TABLE SCHEMA & STRICT RLS
-- Target: Supabase PostgreSQL 15+ with pgvector
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Helper timestamp trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('ur', 'roman_ur', 'en')),
  province_code text NOT NULL DEFAULT 'PK-PB' CHECK (province_code IN ('PK-FED', 'PK-PB', 'PK-ICT', 'PK-SD', 'PK-KP', 'PK-BA', 'PK-GB', 'PK-AJK')),
  district text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. USER ROLES
CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('citizen', 'legal_reviewer', 'admin', 'super_admin')),
  granted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

-- Helper role check function (SECURITY DEFINER in private/safe read check against user_roles only)
CREATE OR REPLACE FUNCTION public.has_staff_role(required_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = ANY(required_roles)
  );
$$;

REVOKE ALL ON FUNCTION public.has_staff_role(text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_staff_role(text[]) TO authenticated;

-- 3. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_ur text NOT NULL,
  title_roman_ur text NOT NULL,
  description_en text NOT NULL,
  description_ur text NOT NULL,
  description_roman_ur text NOT NULL,
  icon_name text NOT NULL DEFAULT 'Scale',
  sort_order integer NOT NULL DEFAULT 0,
  is_emergency boolean NOT NULL DEFAULT false,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. SUBCATEGORIES
CREATE TABLE IF NOT EXISTS public.subcategories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_ur text NOT NULL,
  title_roman_ur text NOT NULL,
  situation_checklist jsonb NOT NULL DEFAULT '[]'::jsonb,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_subcategories_category_id ON public.subcategories(category_id);

-- 5. LEGAL SOURCES
CREATE TABLE IF NOT EXISTS public.legal_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_ur text NOT NULL,
  domain text NOT NULL,
  official_url text NOT NULL,
  jurisdiction_code text NOT NULL CHECK (jurisdiction_code IN ('PK-FED', 'PK-PB', 'PK-ICT', 'PK-SD', 'PK-KP', 'PK-BA')),
  source_type text NOT NULL CHECK (source_type IN ('federal_code', 'provincial_code', 'parliament', 'ombudsman', 'ministry', 'commission', 'government_portal')),
  last_checked_at timestamptz NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. LAWS
CREATE TABLE IF NOT EXISTS public.laws (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid NOT NULL REFERENCES public.legal_sources(id) ON DELETE RESTRICT,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  subcategory_id uuid REFERENCES public.subcategories(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_ur text NOT NULL,
  short_title text NOT NULL,
  act_number text,
  enacted_year integer NOT NULL,
  jurisdiction_code text NOT NULL CHECK (jurisdiction_code IN ('PK-FED', 'PK-PB', 'PK-ICT', 'PK-SD', 'PK-KP', 'PK-BA')),
  official_source_url text NOT NULL,
  effective_date date NOT NULL,
  repealed_date date,
  amendment_history text NOT NULL DEFAULT '',
  last_verified_at timestamptz NOT NULL DEFAULT now(),
  reviewer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_laws_source_id ON public.laws(source_id);
CREATE INDEX IF NOT EXISTS idx_laws_category_id ON public.laws(category_id);
CREATE INDEX IF NOT EXISTS idx_laws_jurisdiction_status ON public.laws(jurisdiction_code, publication_status);

-- 7. LEGAL SECTIONS
CREATE TABLE IF NOT EXISTS public.legal_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  law_id uuid NOT NULL REFERENCES public.laws(id) ON DELETE CASCADE,
  section_number text NOT NULL,
  section_type text NOT NULL DEFAULT 'section' CHECK (section_type IN ('section', 'article', 'rule', 'schedule', 'clause')),
  heading_en text NOT NULL,
  heading_ur text NOT NULL,
  verbatim_excerpt_en text NOT NULL,
  plain_summary_en text NOT NULL,
  plain_summary_ur text NOT NULL,
  plain_summary_roman_ur text NOT NULL,
  practical_rights_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  official_section_url text NOT NULL,
  effective_date date NOT NULL,
  is_in_force boolean NOT NULL DEFAULT true,
  last_verified_at timestamptz NOT NULL DEFAULT now(),
  reviewer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (law_id, section_number)
);
CREATE INDEX IF NOT EXISTS idx_legal_sections_law_id ON public.legal_sections(law_id);
CREATE INDEX IF NOT EXISTS idx_legal_sections_status_force ON public.legal_sections(publication_status, is_in_force);

-- 8. LAW VERSIONS (Historical Amendment Snapshots)
CREATE TABLE IF NOT EXISTS public.law_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  law_id uuid NOT NULL REFERENCES public.laws(id) ON DELETE CASCADE,
  section_id uuid REFERENCES public.legal_sections(id) ON DELETE SET NULL,
  version_number integer NOT NULL,
  snapshot_json jsonb NOT NULL,
  amendment_reference text NOT NULL,
  effective_from date NOT NULL,
  effective_to date,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_law_versions_law_id ON public.law_versions(law_id);

-- 9. LEGAL SEARCH CHUNKS (Hybrid pgvector 768 + tsvector)
CREATE TABLE IF NOT EXISTS public.legal_search_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES public.legal_sections(id) ON DELETE CASCADE,
  law_id uuid NOT NULL REFERENCES public.laws(id) ON DELETE CASCADE,
  jurisdiction_code text NOT NULL,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  language text NOT NULL CHECK (language IN ('en', 'ur', 'roman_ur')),
  chunk_text text NOT NULL,
  search_tsv tsvector GENERATED ALWAYS AS (to_tsvector('simple', coalesce(chunk_text, ''))) STORED,
  embedding vector(768),
  effective_date date NOT NULL,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_chunks_section_id ON public.legal_search_chunks(section_id);
CREATE INDEX IF NOT EXISTS idx_chunks_jurisdiction_status ON public.legal_search_chunks(jurisdiction_code, publication_status);
CREATE INDEX IF NOT EXISTS idx_chunks_search_tsv ON public.legal_search_chunks USING GIN (search_tsv);
CREATE INDEX IF NOT EXISTS idx_chunks_embedding_hnsw ON public.legal_search_chunks USING hnsw (embedding vector_cosine_ops);

-- 10. AUTHORITIES
CREATE TABLE IF NOT EXISTS public.authorities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ur text NOT NULL,
  authority_type text NOT NULL CHECK (authority_type IN ('ombudsman', 'police', 'court', 'commission', 'department', 'regulator', 'helpline')),
  jurisdiction_code text NOT NULL,
  province_code text NOT NULL,
  district text,
  mandate_summary_en text NOT NULL,
  mandate_summary_ur text NOT NULL,
  mandate_summary_roman_ur text NOT NULL,
  official_portal_url text NOT NULL,
  online_complaint_url text,
  is_emergency boolean NOT NULL DEFAULT false,
  last_verified_at timestamptz NOT NULL DEFAULT now(),
  reviewer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_authorities_jurisdiction_status ON public.authorities(jurisdiction_code, publication_status);

-- 11. AUTHORITY CONTACTS
CREATE TABLE IF NOT EXISTS public.authority_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  authority_id uuid NOT NULL REFERENCES public.authorities(id) ON DELETE CASCADE,
  office_title_en text NOT NULL,
  office_title_ur text NOT NULL,
  district text NOT NULL DEFAULT 'All Districts',
  address_en text NOT NULL,
  address_ur text NOT NULL,
  helpline_number text,
  phone_landline text,
  official_email text,
  operating_hours text NOT NULL DEFAULT 'Mon-Fri 09:00-17:00 PKT',
  is_toll_free boolean NOT NULL DEFAULT false,
  last_verified_at timestamptz NOT NULL DEFAULT now(),
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_authority_contacts_authority_id ON public.authority_contacts(authority_id);

-- 12. COMPLAINT PROCEDURES
CREATE TABLE IF NOT EXISTS public.complaint_procedures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  authority_id uuid NOT NULL REFERENCES public.authorities(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_ur text NOT NULL,
  prerequisites_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  steps_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  required_documents_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  statutory_timeline_days integer,
  escalation_authority_id uuid REFERENCES public.authorities(id) ON DELETE SET NULL,
  official_source_url text NOT NULL,
  last_verified_at timestamptz NOT NULL DEFAULT now(),
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_complaint_procedures_authority_id ON public.complaint_procedures(authority_id);
CREATE INDEX IF NOT EXISTS idx_complaint_procedures_category_id ON public.complaint_procedures(category_id);

-- 13. FEE RECORDS
CREATE TABLE IF NOT EXISTS public.fee_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  procedure_id uuid NOT NULL REFERENCES public.complaint_procedures(id) ON DELETE CASCADE,
  fee_title_en text NOT NULL,
  fee_title_ur text NOT NULL,
  amount_pkr numeric(10,2),
  is_free boolean NOT NULL DEFAULT true,
  fee_notes_en text NOT NULL,
  fee_notes_ur text NOT NULL,
  official_source_url text NOT NULL,
  effective_date date NOT NULL,
  last_verified_at timestamptz NOT NULL DEFAULT now(),
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending_review', 'approved', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fee_records_procedure_id ON public.fee_records(procedure_id);

-- 14. CASES (Private Citizen Records)
CREATE TABLE IF NOT EXISTS public.cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  subcategory_id uuid REFERENCES public.subcategories(id) ON DELETE SET NULL,
  jurisdiction_code text NOT NULL DEFAULT 'PK-PB',
  district text,
  status text NOT NULL DEFAULT 'intake' CHECK (status IN ('intake', 'action_planned', 'complaint_drafted', 'submitted', 'escalated', 'resolved')),
  facts_summary_user text NOT NULL DEFAULT '',
  primary_authority_id uuid REFERENCES public.authorities(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cases_user_id ON public.cases(user_id);

CREATE TRIGGER trg_cases_updated_at
  BEFORE UPDATE ON public.cases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 15. CONVERSATIONS
CREATE TABLE IF NOT EXISTS public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Legal Guidance Session',
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('ur', 'roman_ur', 'en')),
  detected_jurisdiction text NOT NULL DEFAULT 'PK-PB',
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  case_id uuid REFERENCES public.cases(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON public.conversations(user_id);

CREATE TRIGGER trg_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 16. MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system_notice')),
  content_redacted text NOT NULL,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('ur', 'roman_ur', 'en')),
  epistemic_tier text NOT NULL DEFAULT 'verified' CHECK (epistemic_tier IN ('verified', 'general', 'uncertain', 'clarification')),
  citations_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  structured_guidance_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON public.messages(user_id);

-- 17. CASE ACTIONS
CREATE TABLE IF NOT EXISTS public.case_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  step_order integer NOT NULL,
  title_en text NOT NULL,
  title_ur text NOT NULL,
  action_type text NOT NULL DEFAULT 'prepare_evidence',
  is_completed boolean NOT NULL DEFAULT false,
  due_note text,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_case_actions_case_id ON public.case_actions(case_id);
CREATE INDEX IF NOT EXISTS idx_case_actions_user_id ON public.case_actions(user_id);

-- 18. DOCUMENTS (Metadata for Private Storage Bucket `case-documents`)
CREATE TABLE IF NOT EXISTS public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  case_id uuid REFERENCES public.cases(id) ON DELETE SET NULL,
  storage_bucket text NOT NULL DEFAULT 'case-documents',
  storage_path text NOT NULL UNIQUE,
  original_filename text NOT NULL,
  mime_type text NOT NULL CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png', 'text/plain')),
  size_bytes integer NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
  sha256_hash text NOT NULL,
  ai_consent_granted boolean NOT NULL DEFAULT false,
  analysis_summary_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON public.documents(user_id);

-- 19. GENERATED APPLICATIONS & COMPLAINTS
CREATE TABLE IF NOT EXISTS public.generated_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  case_id uuid REFERENCES public.cases(id) ON DELETE SET NULL,
  authority_id uuid REFERENCES public.authorities(id) ON DELETE SET NULL,
  template_type text NOT NULL CHECK (template_type IN ('formal_complaint', 'application', 'followup_letter', 'departmental_complaint', 'consumer_complaint', 'employment_complaint')),
  language text NOT NULL CHECK (language IN ('ur', 'en')),
  user_facts_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  editable_body text NOT NULL,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_generated_applications_user_id ON public.generated_applications(user_id);

CREATE TRIGGER trg_generated_applications_updated_at
  BEFORE UPDATE ON public.generated_applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 20. USER FEEDBACK & INCORRECT-INFORMATION REPORTING
CREATE TABLE IF NOT EXISTS public.user_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_type text NOT NULL CHECK (target_type IN ('law_section', 'authority', 'ai_message', 'procedure', 'general')),
  target_id text,
  issue_type text NOT NULL CHECK (issue_type IN ('outdated_law', 'wrong_contact', 'incorrect_citation', 'translation_issue', 'ux_bug')),
  details text NOT NULL CHECK (char_length(details) BETWEEN 10 AND 3000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_user_feedback_status ON public.user_feedback(status);

-- 21. CONTENT REVIEWS (Human Verification Gate)
CREATE TABLE IF NOT EXISTS public.content_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('law', 'legal_section', 'authority', 'complaint_procedure', 'fee_record')),
  entity_id uuid NOT NULL,
  submitted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  decision text NOT NULL DEFAULT 'pending' CHECK (decision IN ('pending', 'approved', 'changes_requested', 'rejected')),
  verification_notes text NOT NULL DEFAULT '',
  source_url_checked text NOT NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_content_reviews_decision ON public.content_reviews(decision);

-- 22. ADMINISTRATIVE AUDIT LOGS (Immutable Trail)
CREATE TABLE IF NOT EXISTS public.administrative_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  before_snapshot jsonb,
  after_snapshot jsonb,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at ON public.administrative_audit_logs(created_at DESC);

-- 23. SAVED AUTHORITIES
CREATE TABLE IF NOT EXISTS public.saved_authorities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  authority_id uuid NOT NULL REFERENCES public.authorities(id) ON DELETE CASCADE,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, authority_id)
);
CREATE INDEX IF NOT EXISTS idx_saved_authorities_user_id ON public.saved_authorities(user_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) ON ALL 23 TABLES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.law_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_search_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authority_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_procedures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.administrative_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_authorities ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated USING ((SELECT auth.uid()) = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE TO authenticated USING ((SELECT auth.uid()) = id);

-- User Roles RLS
CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.has_staff_role(ARRAY['admin', 'super_admin']));
CREATE POLICY "user_roles_manage_super_admin" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['super_admin']));

-- Public Verified Knowledge Base Tables: SELECT only approved rows; staff full access
CREATE POLICY "categories_public_approved" ON public.categories FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "categories_staff_all" ON public.categories FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "subcategories_public_approved" ON public.subcategories FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "subcategories_staff_all" ON public.subcategories FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "legal_sources_public_active" ON public.legal_sources FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "legal_sources_staff_all" ON public.legal_sources FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "laws_public_approved" ON public.laws FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "laws_staff_all" ON public.laws FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "legal_sections_public_approved" ON public.legal_sections FOR SELECT TO anon, authenticated USING (publication_status = 'approved' AND is_in_force = true);
CREATE POLICY "legal_sections_staff_all" ON public.legal_sections FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "law_versions_staff_read_write" ON public.law_versions FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "chunks_public_approved" ON public.legal_search_chunks FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "chunks_staff_all" ON public.legal_search_chunks FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "authorities_public_approved" ON public.authorities FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "authorities_staff_all" ON public.authorities FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "authority_contacts_public_approved" ON public.authority_contacts FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "authority_contacts_staff_all" ON public.authority_contacts FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "complaint_procedures_public_approved" ON public.complaint_procedures FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "complaint_procedures_staff_all" ON public.complaint_procedures FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "fee_records_public_approved" ON public.fee_records FOR SELECT TO anon, authenticated USING (publication_status = 'approved');
CREATE POLICY "fee_records_staff_all" ON public.fee_records FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

-- Strict Owner-Only Citizen Private Tables
CREATE POLICY "cases_owner_all" ON public.cases FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "conversations_owner_all" ON public.conversations FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "messages_owner_all" ON public.messages FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "case_actions_owner_all" ON public.case_actions FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "documents_owner_all" ON public.documents FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "generated_applications_owner_all" ON public.generated_applications FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "saved_authorities_owner_all" ON public.saved_authorities FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

-- User Feedback RLS
CREATE POLICY "feedback_insert_public" ON public.user_feedback FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = (SELECT auth.uid()));
CREATE POLICY "feedback_select_own_or_staff" ON public.user_feedback FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));
CREATE POLICY "feedback_update_staff" ON public.user_feedback FOR UPDATE TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

-- Content Reviews & Immutable Administrative Audit Logs RLS
CREATE POLICY "content_reviews_staff_all" ON public.content_reviews FOR ALL TO authenticated
  USING (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']))
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']));

CREATE POLICY "audit_logs_staff_select" ON public.administrative_audit_logs FOR SELECT TO authenticated
  USING (public.has_staff_role(ARRAY['admin', 'super_admin']));
CREATE POLICY "audit_logs_staff_insert" ON public.administrative_audit_logs FOR INSERT TO authenticated
  WITH CHECK (public.has_staff_role(ARRAY['legal_reviewer', 'admin', 'super_admin']) AND actor_user_id = (SELECT auth.uid()));
