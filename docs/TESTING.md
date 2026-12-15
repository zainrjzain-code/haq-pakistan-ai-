# Testing & Quality Assurance Guide

HAQ Pakistan AI enforces multi-layer automated verification across unit logic, security redaction, database RLS SQL integrity, repeatable Pakistani legal RAG evaluations, and live-browser Playwright E2E testing.

## 1. Unit, Security & 15-Scenario Legal Evaluation Suite (`Vitest`)

Run:
```bash
npm test
```

Covers (`tests/unit/haq-platform.test.ts` + `tests/evals/pakistan-legal-eval.json`):
- **Pakistani PII Redactor**: Formatted & unformatted CNICs, `+92`/`03XX` phone numbers, Pakistani IBANs, emails, and house numbers.
- **Prompt-Injection Isolation**: Blocks instruction-override and unauthorized self-publish prompts.
- **Magic-Byte Upload Verification**: Rejects binary/EXE files spoofed as PDF/TXT and files `> 5 MB`.
- **Citation Post-Validator**: Strips hallucinated section IDs and guarantees unapproved `pending_review`/`draft` staging records never leak to citizens.
- **15-Scenario Repeatable Legal Evaluation Dataset**: Verifies FIR refusal (`Sec. 154`), Justice of the Peace (`Sec. 22-A`), 24-hour Magistrate production (`Art. 10`), Punjab tenancy (`Punjab Rented Premises Act 2009`), Punjab consumer claims (`Sec. 25 & 28`), workplace harassment (`Act 2010`), cyber blackmail (`PECA Sec. 20/21/24`), unpaid wages (`Payment of Wages Act Sec. 15`), LESCO/NADRA (`Wafaqi Mohtasib`), Punjab departmental delay (`Ombudsman Punjab`), Punjab RTI (`14 working days`), **Karachi/Sindh cross-province non-application guardrail**, vague-input clarification prompt, and unverified maritime limitation disclosure.
- **Database RLS Integrity**: Asserts all 23 normalized tables in `0001_haq_core_schema_and_rls.sql` enable Row Level Security.

## 2. TypeScript Static Verification

```bash
npm run typecheck
```

## 3. End-to-End Browser Verification (`Playwright`)

Run against the live application across Desktop (`1280x800`), Tablet (`768x1024`), and Mobile (`390x844`) viewports:

```bash
npx playwright install chromium
npm run test:e2e
```

Verifies (`tests/e2e/haq-e2e.spec.ts`):
- Responsive layout with **zero horizontal overflow** across Desktop, Tablet, and Mobile.
- Native **Urdu RTL (`dir="rtl"`, `lang="ur"`)** and **English LTR (`dir="ltr"`)** bidirectional switching without losing context.
- Live **Ask Haq AI** dispute submission, PII masking badge, verified statutory citation rendering, and saving a case to `/dashboard`.
- **Law & Section Search** filtering (`PK-PB` vs `PK-FED`) and staging isolation.
- **Bilingual Complaint Generator** Urdu RTL formal draft preview.
- **Failure & Security Cases**: HTTP `403` on unauthorized `/api/admin/review` publication approval and HTTP `400` on invalid `/api/chat` input.
