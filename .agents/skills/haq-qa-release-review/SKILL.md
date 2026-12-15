---
name: haq-qa-release-review
description: >-
  Governs automated testing (Vitest + Playwright), PostgreSQL RLS permission testing, Pakistani
  legal RAG citation evaluation, Urdu RTL and English LTR cross-viewport verification, Git
  branching, and Vercel deployment readiness. Activate before marking any feature complete,
  merging branches, or preparing preview/production releases.
---

# Haq QA & Release Review

Never claim a feature works or a test passed without actually executing it and inspecting real output. Follow this verification protocol at the end of every phase.

## 1. Multi-Layer Automated Test Suite

1. **Unit & Integration Tests (`Vitest`)**:
   - Zod schema validation (valid + malformed + boundary payloads).
   - Pakistani PII redactor tests (CNICs, phone numbers, IBANs, emails, Urdu/Roman Urdu mixed text).
   - Jurisdiction router & citation post-validator tests (rejecting cross-province citations, unapproved drafts, and hallucinated section numbers).
   - AI quota-exceeded (`429`) fallback to deterministic search.
2. **Database & RLS Security Tests**:
   - Verify User A cannot `SELECT`, `UPDATE`, or `DELETE` User B's `cases`, `conversations`, `messages`, `documents`, or `generated_applications`.
   - Verify anonymous and standard citizen users cannot read `draft` or `pending_review` legal sections or mutate any knowledge-base table.
   - Verify private storage paths reject unsigned or cross-user access.
3. **End-to-End Browser Verification (`Playwright`)**:
   - Interact with the actual running Next.js application across **Desktop (`1280x800`)**, **Tablet (`768x1024`)**, and **Mobile (`375x812`)**.
   - Test both **English (`dir="ltr"`)** and **Urdu (`dir="rtl"`)** layouts, checking zero horizontal overflow, proper RTL alignment, and lossless mid-conversation language switching.
   - Test **failure cases** explicitly: invalid form inputs, oversized/disallowed file uploads, unauthorized `/admin` navigation, empty search results, and simulated AI rate-limit fallback.

## 2. Repeatable Pakistani Legal Evaluation Dataset

Maintain an automated evaluation dataset (`tests/evals/pakistan-legal-eval.json`) covering at least 15 canonical citizen scenarios (Punjab tenancy eviction, unpaid salary, consumer defective product, police refusal to register FIR / CrPC 22-A, workplace harassment, LESCO overbilling / Federal Mohtasib, Punjab Ombudsman departmental delay, cyber harassment / PECA, out-of-scope Sindh/KP jurisdiction query, and unverifiable obscure claim).
For each scenario, assert:
- Expected jurisdiction (`PK-FED` vs `PK-PB` vs clarification prompt when city is missing).
- Expected verified source citation or explicit "unverified limitation" disclosure.
- Presence of non-lawyer disclaimer and zero fabricated fees/helplines.

## 3. Git Workflow & Release Honesty Gate

- **Branching Discipline**:
  - `feature/*` -> PR/merge into `develop` (Preview verification) -> explicit user approval before merging `develop` -> `main` (Production).
  - Commit lockfiles (`package-lock.json` / `pnpm-lock.yaml`), `.env.example`, migrations, and docs cleanly; run `git status` & secret scan before every commit to guarantee zero leaked `.env.local` or user files.
- **Honest Status Reporting**:
  Every phase completion report must explicitly separate:
  1. **Implemented** (code written & wired)
  2. **Tested** (exact Vitest/Playwright commands run & exit codes)
  3. **Verified** (browser/DB checks confirmed)
  4. **Remaining / Incomplete** (known gaps or next-phase items)
