# Security, Privacy & Threat Mitigation Architecture

## 1. Secret & Credential Hygiene
- `.gitignore` strictly blocks `.env`, `.env.local`, `.env*.local`, `.local-data/`, and `.vercel/`.
- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are exposed to browser code. `GEMINI_API_KEY`, `HAQ_SESSION_SIGNING_SECRET`, and any optional `SUPABASE_SERVICE_ROLE_KEY` remain strictly server-only.
- No citizen PII, CNICs, raw uploaded files, or API tokens are written to application logs.

## 2. Row Level Security (RLS) & Server-Side RBAC
- All 23 database tables enable PostgreSQL RLS.
- Private citizen tables (`cases`, `conversations`, `messages`, `case_actions`, `documents`, `generated_applications`, `saved_authorities`) enforce `(SELECT auth.uid()) = user_id` on both `USING` and `WITH CHECK`.
- Public statutory tables (`laws`, `legal_sections`, `legal_search_chunks`, `authorities`, `complaint_procedures`, `fee_records`) restrict public `SELECT` strictly to `publication_status = 'approved'`.
- Human publication approvals (`PATCH /api/admin/review`) enforce server-side role verification (`legal_reviewer` / `admin` / `super_admin`) and record immutable entries in `administrative_audit_logs`.

## 3. Free-Tier AI Privacy & Pakistani PII Redaction
- Because Google AI Studio's $0 Free Tier terms permit service-improvement review when billing is disabled, `src/lib/security/pii-redactor.ts` deterministically scrubs Pakistani CNICs (`XXXXX-XXXXXXX-X` & 13-digit), Pakistani mobile/landline phone numbers, Pakistani IBANs, email addresses, and street/house numbers *before* any external LLM call.
- Document Analyzer performs local server-side parsing by default and never transmits document text to an external AI provider unless the user explicitly checks the informed consent box.

## 4. Untrusted Uploads, Signed URLs & Prompt-Injection Defense
- Uploads are capped at `5 MB` and verified against magic-byte file headers (`%PDF-`, PNG, JPEG, or NUL-free UTF-8 TXT).
- Downloads require short-lived HMAC-signed URLs (`300s` TTL) bound to the uploading owner's session.
- User inputs and document texts are isolated inside `<untrusted_citizen_input>` / `<untrusted_document_text>` tags and scanned against instruction-override patterns.
- Security response headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` on private routes) are enforced in `next.config.ts`.
