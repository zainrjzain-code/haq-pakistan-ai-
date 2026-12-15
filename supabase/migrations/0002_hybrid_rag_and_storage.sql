-- ==============================================================================
-- HAQ PAKISTAN AI — MIGRATION 0002: HYBRID RAG RPC, PRIVATE STORAGE & ERASURE
-- ==============================================================================

-- 1. PRIVATE STORAGE BUCKET `case-documents` (5 MB max, strict MIME whitelist)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'case-documents',
  'case-documents',
  false,
  5242880,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'text/plain']
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png', 'text/plain'];

-- Storage RLS: Only authenticated owner of `{user_id}/...` folder may access
CREATE POLICY "case_docs_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'case-documents'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

CREATE POLICY "case_docs_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'case-documents'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

CREATE POLICY "case_docs_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'case-documents'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  )
  WITH CHECK (
    bucket_id = 'case-documents'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

CREATE POLICY "case_docs_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'case-documents'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

-- 2. HYBRID LEGAL SEARCH RPC (pgvector 768 + PostgreSQL Full-Text Search)
-- Enforces:
--   * publication_status = 'approved'
--   * is_in_force = true AND effective_date <= as_of_date
--   * strict jurisdiction filtering (never cross-applies provincial statutes)
CREATE OR REPLACE FUNCTION public.match_verified_legal_chunks(
  query_text text,
  query_embedding vector(768) DEFAULT NULL,
  allowed_jurisdictions text[] DEFAULT ARRAY['PK-FED', 'PK-PB'],
  as_of_date date DEFAULT CURRENT_DATE,
  match_count integer DEFAULT 6
)
RETURNS TABLE (
  chunk_id uuid,
  section_id uuid,
  law_id uuid,
  law_title_en text,
  law_title_ur text,
  short_title text,
  section_number text,
  section_type text,
  heading_en text,
  heading_ur text,
  chunk_text text,
  jurisdiction_code text,
  official_section_url text,
  effective_date date,
  last_verified_at timestamptz,
  hybrid_score double precision
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    c.id AS chunk_id,
    s.id AS section_id,
    l.id AS law_id,
    l.title_en AS law_title_en,
    l.title_ur AS law_title_ur,
    l.short_title,
    s.section_number,
    s.section_type,
    s.heading_en,
    s.heading_ur,
    c.chunk_text,
    c.jurisdiction_code,
    s.official_section_url,
    s.effective_date,
    s.last_verified_at,
    (
      COALESCE(
        CASE
          WHEN query_embedding IS NOT NULL AND c.embedding IS NOT NULL
          THEN (1.0 - (c.embedding <=> query_embedding)) * 0.65
          ELSE 0.0
        END,
        0.0
      )
      +
      COALESCE(
        ts_rank_cd(c.search_tsv, websearch_to_tsquery('simple', coalesce(query_text, ''))) * 0.35,
        0.0
      )
    ) AS hybrid_score
  FROM public.legal_search_chunks c
  JOIN public.legal_sections s ON s.id = c.section_id
  JOIN public.laws l ON l.id = c.law_id
  WHERE c.publication_status = 'approved'
    AND s.publication_status = 'approved'
    AND l.publication_status = 'approved'
    AND s.is_in_force = true
    AND s.effective_date <= as_of_date
    AND (l.repealed_date IS NULL OR l.repealed_date > as_of_date)
    AND c.jurisdiction_code = ANY(allowed_jurisdictions)
    AND (
      query_embedding IS NOT NULL
      OR c.search_tsv @@ websearch_to_tsquery('simple', coalesce(query_text, ''))
      OR c.chunk_text ILIKE '%' || coalesce(query_text, '') || '%'
    )
  ORDER BY hybrid_score DESC, s.last_verified_at DESC
  LIMIT LEAST(GREATEST(match_count, 1), 20);
$$;

GRANT EXECUTE ON FUNCTION public.match_verified_legal_chunks(text, vector, text[], date, integer) TO anon, authenticated;

-- 3. CITIZEN SELF-SERVICE DATA DELETION RPC (Right to Erasure)
CREATE OR REPLACE FUNCTION public.delete_my_citizen_data()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  uid uuid := (SELECT auth.uid());
  deleted_cases int := 0;
  deleted_chats int := 0;
  deleted_docs int := 0;
  deleted_apps int := 0;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to delete personal data.';
  END IF;

  WITH dc AS (DELETE FROM public.generated_applications WHERE user_id = uid RETURNING 1)
  SELECT count(*) INTO deleted_apps FROM dc;

  WITH dd AS (DELETE FROM public.documents WHERE user_id = uid RETURNING 1)
  SELECT count(*) INTO deleted_docs FROM dd;

  WITH dconv AS (DELETE FROM public.conversations WHERE user_id = uid RETURNING 1)
  SELECT count(*) INTO deleted_chats FROM dconv;

  WITH dcase AS (DELETE FROM public.cases WHERE user_id = uid RETURNING 1)
  SELECT count(*) INTO deleted_cases FROM dcase;

  DELETE FROM public.saved_authorities WHERE user_id = uid;

  RETURN jsonb_build_object(
    'deleted_cases', deleted_cases,
    'deleted_conversations', deleted_chats,
    'deleted_documents', deleted_docs,
    'deleted_applications', deleted_apps,
    'erased_at', now()
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_my_citizen_data() TO authenticated;
