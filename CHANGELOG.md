# Changelog

All notable changes to **HAQ Pakistan AI** are documented in this file.

## [1.0.0] — 2026-12-14

### Added
- **Agent Skills Governance**: Curated 11 vetted MIT/Apache-2.0 skills + authored 7 project-specific custom Haq Pakistan AI skills in `.agents/skills/`.
- **Brand Identity & Design System**: Vectorized golden-ratio geometric shield monogram across `public/brand/` SVGs & PNGs, multi-size `favicon.ico`, adaptive `icon.svg`, PWA maskable icons, `1200x630` Open Graph card, and WCAG AAA/AA token system (`#123C32`, `#1B5545`, `#C9A96E`, `#F8F7F2`, `#FFFFFF`, `#202923`).
- **Trilingual Bidirectional UX**: Lossless context-preserving switching across **English (`dir="ltr"`)**, **Roman Urdu (`dir="ltr"`)**, and **Urdu (`dir="rtl"`, `Noto Sans Arabic`)**.
- **23-Table Normalized Database & RLS Migrations**: Created `supabase/migrations/0001_haq_core_schema_and_rls.sql` and `0002_hybrid_rag_and_storage.sql` with `pgvector(768)`, `tsvector` hybrid search RPC, private `case-documents` storage policies, and self-service data erasure RPC.
- **Zero-Hallucination AI & Security Engine**: Implemented provider-independent `AIProvider` (`Gemini` free-tier + deterministic statutory fallback), Pakistani PII redactor (`CNIC`, phone, IBAN, email, address), prompt-injection filter, jurisdiction isolator (`PK-FED` vs `PK-PB`), and Citation Post-Validator.
- **All 17 Core Product Modules**: Built Public Website, Ask Haq AI, Rights Categories, Situation Playbooks, Verified Laws Search, Authority & Helpline Directory, Bilingual Complaint Builder, Document Analyzer, Saved Cases Dashboard, Emergency Help, Feedback Reporter, Supabase SSR Auth, Privacy Erasure, and RBAC Admin Verification Dashboard.
- **Automated Verification Suite**: Added Vitest unit/security/schema tests, 15-scenario Pakistani Legal Evaluation Dataset (`tests/evals/pakistan-legal-eval.json`), and Playwright cross-viewport RTL/LTR E2E tests.
