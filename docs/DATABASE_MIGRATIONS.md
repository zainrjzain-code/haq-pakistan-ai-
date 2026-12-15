# Database Schema, Migrations & Row Level Security (RLS) Guide

## 1. Normalized 23-Table Architecture

Migration `supabase/migrations/0001_haq_core_schema_and_rls.sql` provisions all 23 normalized tables in `public` with `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` enforced on every table from creation:

1. `profiles` — Citizen language (`ur`, `roman_ur`, `en`), province, and district preferences.
2. `user_roles` — RBAC assignments (`citizen`, `legal_reviewer`, `admin`, `super_admin`).
3. `categories` — Citizen-rights domains.
4. `subcategories` — Granular dispute subcategories & clarification checklists.
5. `legal_sources` — Official Pakistani legal portals (`pakistancode.gov.pk`, `punjablaws.gov.pk`, `na.gov.pk`, `ombudsmanpunjab.gov.pk`, `mohr.gov.pk`, `nchr.gov.pk`, `punjab.gov.pk`).
6. `laws` — Statutory metadata, jurisdiction code (`PK-FED`, `PK-PB`), effective/repeal dates, reviewer ID, and publication status.
7. `legal_sections` — Section/article numbers, verbatim text, trilingual plain-language summaries, and `is_in_force` flag.
8. `law_versions` — Historical amendment snapshots (`jsonb`).
9. `legal_search_chunks` — Hybrid `vector(768)` HNSW index + `tsvector` GIN index.
10. `authorities` — Government authorities, courts, tribunals, ombudsmen, and emergency services.
11. `authority_contacts` — District addresses, toll-free helplines, and operating hours.
12. `complaint_procedures` — Step-by-step filing instructions, prerequisites, timelines, and escalation links.
13. `fee_records` — Verified fee disclosures (`PKR 0` free ombudsman/consumer filings vs statutory stamp notes).
14. `cases` — Private citizen case records (`(SELECT auth.uid()) = user_id`).
15. `conversations` — Private guided chat sessions.
16. `messages` — PII-redacted conversation turns, epistemic labels, and verified citations JSON.
17. `case_actions` — Citizen step-by-step action checklist items.
18. `documents` — Metadata for private `case-documents` uploads (`<= 5 MB`, SHA-256 hash, explicit AI consent boolean).
19. `generated_applications` — Saved Urdu/English complaint drafts and user fact payloads.
20. `user_feedback` — Public amendment/error reports.
21. `content_reviews` — Human legal reviewer verification decisions (`pending`, `approved`, `changes_requested`, `rejected`).
22. `administrative_audit_logs` — Append-only administrative audit trail.
23. `saved_authorities` — User-bookmarked authorities.

## 2. Applying Migrations Safely

- Never execute destructive `DROP TABLE` or column truncations without explicit owner approval and database backup.
- Run `0001_haq_core_schema_and_rls.sql` followed by `0002_hybrid_rag_and_storage.sql` inside the Supabase Dashboard SQL Editor or via `npx supabase db push` on a development/staging project before production.
