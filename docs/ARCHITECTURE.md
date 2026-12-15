# Architecture Documentation — HAQ Pakistan AI

## 1. Layered System Overview

HAQ Pakistan AI uses a **Next.js 15 App Router** architecture backed by **Supabase PostgreSQL + `pgvector` + Auth + Private Storage** and a **Provider-Independent AI & Deterministic Statutory Engine**:

1. **Presentation Layer (`src/app/`, `src/components/`)**:
   - Three distinct experiences: **Public Website**, **Citizen Workspace**, and **Admin Governance Dashboard**.
   - Tailwind CSS v4 CSS-variable tokens (`src/app/globals.css`), `Inter` + `Noto Sans Arabic` self-hosted fonts, logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`), and `<MotionConfig reducedMotion="user">`.
2. **Server Validation & Security Boundary (`src/app/api/`, `src/lib/security/`, `src/lib/validation/`)**:
   - Every mutation and query validates payloads through **Zod** schemas (`src/lib/validation/schemas.ts`), enforces sliding-window rate limits (`src/lib/security/rate-limit.ts`), verifies file magic bytes (`<= 5 MB`), and resolves user identity via `@supabase/ssr` (`supabase.auth.getUser()`) or HMAC-SHA256 signed `HttpOnly` citizen session cookies.
3. **Zero-Hallucination Legal RAG Pipeline (`src/lib/ai/provider.ts`, `src/lib/ai/rag-engine.ts`)**:
   - **PII Scrubber**: Masks CNICs, Pakistani phone numbers, emails, IBANs, and house numbers *before* calling any external LLM.
   - **Jurisdiction Gate**: Separates `PK-FED` (nationwide) from `PK-PB` (Punjab only) and refuses to cross-apply Punjab provincial legislation to other provinces.
   - **Closed-World Retrieval**: Queries exclusively `publication_status = 'approved'` and currently effective statutory sections.
   - **Citation Post-Validator**: Parses structured JSON output, verifies every `citedSectionId` belongs to the retrieved approved set, strips ungrounded claims, and appends the trilingual non-lawyer legal disclaimer.
   - **Graceful `429` Quota Fallback**: Automatically falls back to deterministic statutory + situation-playbook resolution whenever free-tier RPM/RPD quotas are exhausted.
4. **Data & Storage Layer (`supabase/migrations/`, `src/lib/storage/server-store.ts`)**:
   - Normalized 23-table PostgreSQL schema with Row Level Security enabled on 100% of tables, `vector(768)` HNSW index, `tsvector` GIN index, and private `case-documents` bucket served solely via short-lived signed URLs.
