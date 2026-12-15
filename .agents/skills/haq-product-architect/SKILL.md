---
name: haq-product-architect
description: >-
  Guides product architecture, module scoping, database normalization, AI provider abstraction,
  and strict zero-budget governance for Haq Pakistan AI. Activate this skill whenever planning
  features, designing APIs, modifying database schemas, integrating AI models, or checking
  approval gates across any of the 17 core modules.
---

# Haq Product Architect

Use this skill to keep every engineering decision aligned with the Haq Pakistan AI Master Project Charter and $0 Free-Tier Handover constraints.

## 1. Core Citizen Journey Mandate

Every citizen-facing workflow must support the 8-stage resolution pipeline:

`PROBLEM -> CLARIFICATION -> VERIFIED LAW -> RIGHTS -> ACTION PLAN -> AUTHORITY -> COMPLAINT -> ESCALATION`

- Never jump from a vague user problem directly to a legal conclusion without asking targeted clarification questions (e.g., province/city, employment or tenancy type, written contract vs. verbal, prior complaint filed).
- Cover both everyday civil/administrative disputes (tenancy, consumer fraud, unpaid wages, utility overbilling, NADRA/municipal delays, harassment, workplace disputes) and serious citizen-rights violations (police misconduct, unlawful detention, bribery). Never restrict the system to criminal law.
- Allow basic legal guidance without mandatory signup; require authentication only when saving cases, uploading private documents, or persisting personal applications.

## 2. Geographical & Language Rollout Rules

- **Phase 1 Scope**: Punjab, Pakistan (Federal laws applicable in Punjab + Punjab provincial legislation & Punjab departments/ombudsmen).
- **Phase 2 & 3 Readiness**: Schema and routing must parameterize `jurisdiction_code` (`PK-FED`, `PK-PB`, `PK-ICT`, `PK-SD`, `PK-KP`, `PK-BA`) so future expansion requires data ingestion rather than schema rewrites.
- **Trilingual Continuity**: Support **Urdu (RTL)**, **Roman Urdu (LTR)**, and **English (LTR)**. Store `language_preference` per conversation/message while keeping canonical legal citations anchored to verified statutory records so switching languages mid-conversation never drops conversation context.

## 3. Functional Completeness Across All 17 Core Modules

Never ship decorative buttons, dead links, or fake statistics. Every UI control must wire to real logic across:
1. Public landing website
2. Ask Haq AI assistant
3. Citizen rights categories
4. Situation-based legal guidance
5. Verified legal knowledge base
6. Law and section search
7. Authority and department finder
8. Helpline directory
9. Complaint and application generator
10. Document analyzer
11. Know Your Rights educational library
12. Saved cases and user dashboard
13. Emergency help section
14. Admin dashboard
15. Legal content verification and approval system
16. Feedback and incorrect-information reporting
17. User account and privacy management

## 4. Provider-Independent AI & $0 Budget Governance

- **AI Abstraction Layer**: Route all LLM and embedding calls through a server-side interface (`AIProvider` adapter in `src/lib/ai/provider.ts`) configured solely via environment variables (`AI_PROVIDER`, `AI_MODEL`, `GEMINI_API_KEY`). Never couple business logic or UI components directly to `@google/genai` SDK types.
- **Graceful Quota Handling**: Catch HTTP `429` / quota exhaustion cleanly and degrade gracefully to deterministic PostgreSQL full-text search (`tsvector`) over verified laws, structured situation guides, and authority directories so citizens are never stranded when free-tier daily/minute quotas spike.
- **Strict $0 Budget Checklist** (run before adding any package or service):
  - [ ] Is the package/service 100% open-source (MIT/Apache-2.0/BSD/ISC) or on a verified free tier requiring no credit card and no auto-upgrade?
  - [ ] Does it fit within Supabase Free Tier (`500 MB` DB, `1 GB` private storage, `5 GB` egress) and Vercel Hobby (`non-commercial`, serverless execution limits)?
  - [ ] Are vector dimensions capped (e.g., `768` dims) so 50,000+ legal chunks fit comfortably within `500 MB`?

## 5. Mandatory Approval Gates

Pause and obtain explicit user approval before:
1. Production deployment (`main` branch / production Vercel alias).
2. Destructive database migrations (`DROP`, column truncation, irreversible data rewrites).
3. Any paid external service, paid API key, domain purchase, or billing activation.
4. Publishing legal records to `published` status (AI can never self-approve legal content).
5. Sending identifiable citizen PII or private uploaded documents to third-party providers without reviewed privacy terms and user consent.
6. Irreversible security or authentication policy changes.
