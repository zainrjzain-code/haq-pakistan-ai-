---
name: pakistan-legal-accuracy
description: >-
  Enforces Pakistani statutory accuracy, Federal vs. Provincial jurisdiction separation,
  official government source verification, citation schemas, zero-hallucination RAG validation,
  and human-in-the-loop legal publishing rules. Activate whenever ingesting legal content,
  building RAG prompts/validators, generating complaints, or displaying laws and authorities.
---

# Pakistan Legal Accuracy & Jurisdiction Verification

Legal inaccuracy harms vulnerable citizens. Follow this workflow whenever handling laws, sections, procedures, fees, helplines, authorities, or AI legal answers.

## 1. Strict Jurisdiction Separation

Pakistan operates a federal constitutional framework (18th Amendment division of legislative lists).
- **Never apply one province's statute to another jurisdiction.** Example: *Punjab Rented Premises Act, 2009* applies in Punjab (`PK-PB`), NOT in Islamabad Capital Territory (`PK-ICT`) or Sindh (`PK-SD`).
- Always classify and tag every legal record and user query along four axes:
  1. **Federal Law** (`PK-FED` — e.g., Constitution of Pakistan 1973, PPC, CrPC, PECA 2016, NADRA Ordinance).
  2. **Provincial Law** (`PK-PB` in Phase 1 — e.g., Punjab Consumer Protection Act 2005, Punjab Protection against Harassment of Women at the Workplace adaptations, Punjab Tenancy/Rented Premises laws, Punjab Police Order rules).
  3. **Local / Departmental Rules** (e.g., municipal bylaws, LESCO/FESCO/MEPCO NEPRA consumer service manual procedures, Ombudsman Punjab filing rules).
  4. **Forum / Court / Ombudsman Procedure** (e.g., Consumer Court vs. Provincial Mohtasib vs. Federal Mohtasib vs. Labour Court vs. Magistrate under CrPC Section 22-A).
- If the user's city/province is unknown and the issue involves provincial law or local authorities, **ask for the user's district/city before citing provincial statutes or offices**.

## 2. Official Pakistani Source Hierarchy

Source legal text and authority procedures exclusively from verified official portals:
1. **The Pakistan Code** (`pakistancode.gov.pk`) — Ministry of Law and Justice federal statutes.
2. **Punjab Laws Online** (`punjablaws.gov.pk`) — Law & Parliamentary Affairs Dept., Govt. of the Punjab.
3. **National Assembly / Senate of Pakistan** (`na.gov.pk` / `senate.gov.pk`) — passed bills & constitutional amendments.
4. **Government of the Punjab Official Portal** (`punjab.gov.pk`) — departmental directories & citizen services.
5. **Office of the Ombudsman Punjab** (`ombudsmanpunjab.gov.pk`) — provincial maladministration complaint procedures.
6. **Ministry of Human Rights** (`mohr.gov.pk`) — human rights frameworks & helplines (e.g., 1099).
7. **National Commission for Human Rights** (`nchr.gov.pk`) — statutory human rights complaint mechanisms.

> **Important**: Do not assume these portals offer public REST APIs. All records enter Haq Pakistan AI via structured ingestion into staging tables and require human admin approval before becoming retrievable by citizens.

## 3. Mandatory Legal Record Metadata Checklist

Every record in `laws` / `legal_sections` / `law_versions` must include:
- [ ] `law_title` (exact statutory title and year)
- [ ] `section_or_article` (exact section, sub-section, clause, or constitutional article)
- [ ] `jurisdiction` (`PK-FED`, `PK-PB`, etc.)
- [ ] `category_id` / `subcategory_id`
- [ ] `official_source_url` (direct verifiable URL to official gazette/code)
- [ ] `effective_date` (and repeal/supersession status for effective-date filtering)
- [ ] `amendment_history` (notes on known amendments)
- [ ] `last_verified_at` (ISO timestamp of last human check)
- [ ] `reviewer_id` (human admin who verified the text)
- [ ] `publication_status` (`draft` | `pending_review` | `approved` | `archived` — **only `approved` records enter citizen RAG retrieval!**)

## 4. Zero-Hallucination RAG & Response Validation Rules

Never allow the AI assistant or document generator to invent:
- Laws, ordinances, articles, or section numbers
- Supreme Court / High Court case citations or judgments
- Filing fees, stamp paper values, or statutory limitation deadlines
- Helpline numbers, office addresses, or email contacts
- Legal procedures or guaranteed legal outcomes

### Mandatory Three-Tier Epistemic Labeling in AI Outputs
Every AI response must explicitly label statements into three categories:
1. **Verified Legal Provision**: Backed by an `approved` database chunk with matching `section_or_article` and clickable citation card.
2. **General Procedural Explanation**: Plain-language explanation of how a process generally works in Urdu / Roman Urdu / English.
3. **Unverified / Needs Professional Confirmation**: Explicit notice whenever our verified knowledge base does not yet cover a specific statute, local fee, or recent amendment.

### Citation Post-Validator Step
Before returning any AI response to the client:
1. Parse all cited `section_id` / `chunk_id` tokens returned in the structured JSON output.
2. Verify every cited ID exists in the retrieved context set for that turn and has `publication_status = 'approved'`.
3. Strip or flag any ungrounded section number mentioned in prose that does not match retrieved statutory chunks.
4. Append the non-lawyer disclaimer ("Haq Pakistan AI provides verified legal information and citizen empowerment tools, not formal legal representation or guaranteed court outcomes").
