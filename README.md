# HAQ Pakistan AI (حق پاکستان اے آئی)

**AI-Powered Pakistani Citizen Rights, Human-Verified Statutory Knowledge & Practical Legal Action Platform**

![Brand Shield](./public/brand/haq-logo.svg)

HAQ Pakistan AI helps ordinary Pakistani citizens understand their constitutional and statutory rights in **Urdu (RTL)**, **Roman Urdu**, and **English (LTR)**, identify the exact applicable law and competent government authority, and prepare formal written complaints—engineered strictly on a **$0 open-source & free-tier stack**.

---

## Core Citizen Experience

`PROBLEM → CLARIFICATION → VERIFIED LAW → RIGHTS → ACTION PLAN → AUTHORITY → COMPLAINT → ESCALATION`

### Phase 1 Geographical Strategy
- **Full Statutory & Departmental Coverage**: **Punjab, Pakistan (`PK-PB`)** + **Federal Law (`PK-FED`)**.
- **Strict Jurisdictional Isolation**: Provincial statutes (such as the *Punjab Rented Premises Act, 2009* or *Punjab Consumer Protection Act, 2005*) are **never** cross-applied to Sindh, KP, Balochistan, or ICT.

---

## All 17 Functional Modules Included

1. **Public Landing Website** (`/`) — Immediate problem intake, 8-stage resolution rail, situation starters, and official portal matrix.
2. **Ask Haq AI Assistant** (`/ask`) — Trilingual guided assistant with jurisdiction detection, PII auto-redaction, citation post-validation, and graceful `429` deterministic fallback.
3. **Citizen Rights Categories** (`/rights`) — Police/FIR, Tenancy, Consumer Protection, Women/Workplace Safety, Employment/Wages, Government Delays/Ombudsmen, and Cyber Harassment.
4. **Situation-Based Legal Guidance** (`/rights`) — Step-by-step action checklists and "Mistakes to Avoid" playbooks.
5. **Verified Legal Knowledge Base** (`/laws`) — Human-approved statutory provisions with verbatim excerpts, effective dates, and official URLs.
6. **Law & Section Search** (`/laws`) — Filterable by keyword, section/article number, category, and Federal vs. Punjab jurisdiction.
7. **Authority & Department Finder** (`/authorities`) — Courts, Rent Tribunals, Consumer Courts, Provincial/Federal Ombudsmen, Labour Offices, and Cyber Crime Centers.
8. **Helpline Directory** (`/authorities` & `/emergency`) — Verified public helplines (`15`, `1122`, `1043`, `1099`, `1121`, `1050`, `1055`, `1787`, `1991`) with fee records.
9. **Complaint & Application Generator** (`/complaints`) — Editable, printable Urdu & English formal complaints separating citizen-provided facts from statutory headers.
10. **Privacy-First Document Analyzer** (`/analyzer`) — `5 MB` magic-byte-checked private uploads, signed download URLs, PII scrubbing, and explicit external-AI consent gate.
11. **Know Your Rights Educational Library** (`/rights`) — Everyday plain-language legal literacy guides.
12. **Saved Cases & User Dashboard** (`/dashboard`) — Case tracker, interactive action checklists, and bookmarked authorities.
13. **Emergency Help Section** (`/emergency`) — Crisis numbers + one-click "Quick Safe Exit" button.
14. **Admin Dashboard** (`/admin`) — Operational legal governance counts, outdated alerts (`>180 days`), feedback review, and audit history.
15. **Legal Content Verification & Approval System** (`/admin`) — Server-enforced RBAC ensuring AI can never publish legal records without human reviewer approval.
16. **Feedback & Incorrect-Information Reporting** (`/feedback`) — Public amendment and contact-error reporting pipeline.
17. **User Account & Privacy Management** (`/auth` & `/dashboard`) — Supabase SSR authentication + one-click permanent personal data deletion.

---

## Quick Start

```bash
cp .env.example .env.local
# Populate NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, and GEMINI_API_KEY
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## Documentation Index

- [Architecture Documentation](./docs/ARCHITECTURE.md)
- [Installation Guide](./docs/INSTALLATION.md)
- [Database Schema & Migrations Guide](./docs/DATABASE_MIGRATIONS.md)
- [API Reference](./docs/API.md)
- [Testing & Legal Evaluation Guide](./docs/TESTING.md)
- [Deployment Guide (GitHub, Vercel Hobby & Supabase Free Tier)](./docs/DEPLOYMENT.md)
- [Security & Privacy Architecture](./docs/SECURITY.md)
- [Known Limitations & Free-Tier Boundaries](./docs/KNOWN_LIMITATIONS.md)
- [Brand Identity & Asset Guidelines](./public/brand/brand-guidelines.md)
- [Changelog](./CHANGELOG.md)

---

## Legal Disclaimer

HAQ Pakistan AI provides verified statutory information and citizen empowerment tools—**not** formal legal representation, a law firm, or guaranteed judicial outcomes.
