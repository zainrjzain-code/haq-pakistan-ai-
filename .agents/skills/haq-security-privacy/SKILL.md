---
name: haq-security-privacy
description: >-
  Enforces sensitive citizen case privacy, PostgreSQL Row Level Security (RLS), Supabase SSR auth,
  private document storage, Pakistani PII redaction before free-tier LLM calls, prompt-injection
  defense, Zod validation, rate limiting, and user data deletion. Activate whenever writing SQL
  migrations, API routes, Server Actions, auth middleware, file uploads, or AI prompts.
---

# Haq Security & Privacy

Citizens sharing police misconduct, harassment, tenancy, employment, or corruption grievances entrust Haq Pakistan AI with sensitive personal facts. Treat every user input and uploaded file as high-sensitivity data.

## 1. Credentials & Secret Isolation

- Store development secrets exclusively in `.env.local` (gitignored) and deployment secrets in Vercel Environment Variables. Commit only `.env.example` with placeholder values.
- **Never** expose `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` to client bundles (`NEXT_PUBLIC_*` is restricted strictly to `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
- **Never** print tokens, API keys, raw citizen documents, or CNIC numbers in console logs, error responses, analytics, or screenshots.

## 2. Database Row Level Security (RLS) & Server Authorization

- Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on **every single table** in the `public` schema in the very first migration creating that table.
- **Citizen Private Tables** (`profiles`, `conversations`, `messages`, `cases`, `case_actions`, `documents`, `generated_applications`):
  - Strict owner policy: `(SELECT auth.uid()) = user_id`.
  - Anonymous/guest guidance sessions must use ephemeral short-lived signed session tokens or client-only state without exposing other guests' rows.
- **Public Knowledge Tables** (`categories`, `subcategories`, `legal_sources`, `laws`, `legal_sections`, `law_versions`, `legal_search_chunks`, `authorities`, `authority_contacts`, `complaint_procedures`, `fee_records`):
  - Public `SELECT` allowed **only where `publication_status = 'approved'`**.
  - `INSERT`, `UPDATE`, `DELETE` restricted strictly to verified `admin` / `legal_reviewer` roles checked both in server actions/API routes AND inside RLS policies.
- **Audit Logs** (`administrative_audit_logs`): Append-only for authorized server actions; read-only for super-admins; never updatable or deletable by ordinary users.

## 3. Free-Tier AI Data-Privacy & PII Redaction Gate

Because free-tier LLM providers may log prompts under standard free-tier terms:
1. **Deterministic PII Scrubber (`src/lib/security/pii-redactor.ts`)**: Before sending any citizen message or extracted document snippet to an external AI provider, automatically detect and mask:
   - Pakistani CNIC / NICOP numbers (`\b\d{5}-\d{7}-\d\b` and 13-digit contiguous variants -> `[REDACTED_CNIC]`)
   - Pakistani mobile/landline numbers (`(?:\+92|0092|0)3\d{2}[-\s]?\d{7}` -> `[REDACTED_PHONE]`)
   - Email addresses (`[REDACTED_EMAIL]`), bank IBANs (`PK\d{2}[A-Z]{4}\d{16}` -> `[REDACTED_IBAN]`), and exact house/street numbers where detectable.
2. **Explicit Document Consent**: Never transmit uploaded document contents to an external AI model unless the citizen explicitly checks the clear plain-language consent notice explaining how redaction and external AI analysis work.
3. **Local Re-Hydration**: Keep user-supplied names/contacts strictly in user-controlled form state or encrypted/RLS-protected database fields when rendering final downloadable PDF complaints.

## 4. Untrusted Document Upload & Prompt-Injection Defense

- **Private Storage Only**: Store user uploads in a private Supabase Storage bucket (`case-documents`) with `public = false`, scoped path `{user_id}/{case_id}/{uuid}.{ext}`, strict file-size cap (e.g., `<= 5 MB` to protect the `1 GB` free-tier bucket), and server-side magic-byte MIME verification (`application/pdf`, `image/jpeg`, `image/png`, `text/plain`). Serve downloads exclusively via short-lived signed URLs (`60–300s` expiry).
- **Prompt-Injection Isolation**: Wrap all user messages and extracted document text in strict XML/delimiter tags treated strictly as untrusted data. Never allow prompt text or uploaded documents to trigger administrative mutations, bypass citation validation, or alter system instructions.
- **Right to Erasure**: Provide a one-click **"Delete My Data"** action in User Account & Privacy Management that purges storage objects first, cascades deletion across `cases`, `conversations`, `documents`, and `generated_applications`, and confirms complete removal.
