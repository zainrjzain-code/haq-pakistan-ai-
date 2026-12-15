# Known Limitations & Honest Operational Disclosures

In compliance with HAQ Pakistan AI's transparency charter, the following limitations apply to v1.0 ($0 Free-Tier Build):

1. **Geographical Scope (Phase 1 — Punjab & Federal Law)**:
   - Verified provincial statutes and provincial department procedures in v1.0 cover **Punjab (`PK-PB`)** plus nationwide **Federal statutes (`PK-FED`)**.
   - Provincial statutes for **Sindh (`PK-SD`)**, **Khyber Pakhtunkhwa (`PK-KP`)**, **Balochistan (`PK-BA`)**, **ICT (`PK-ICT` local laws)**, **Gilgit-Baltistan**, and **AJK** are intentionally not guessed or cross-applied and are scheduled for Phase 2/3 human legal ingestion.
2. **Not Formal Legal Representation**:
   - HAQ Pakistan AI provides verified statutory education, authority routing, and citizen-authored complaint formatting—not legal advice from a licensed Advocate or guaranteed court outcomes.
3. **No Official Live Government REST APIs**:
   - Pakistani statutory portals (`pakistancode.gov.pk`, `punjablaws.gov.pk`) do not offer public developer REST APIs with automated SLA. All legal provisions are curated and must pass human admin approval (`publication_status = 'approved'`) before appearing to citizens.
4. **$0 Free-Tier Service Quotas**:
   - **Google Gemini Free Tier**: Subject to Google AI Studio RPM/RPD caps; when exhausted (`HTTP 429`), Ask Haq AI automatically degrades to its deterministic verified statutory search and situation-playbook engine so citizens still receive accurate citations and action plans.
   - **No Paid OCR**: Under the strict $0 budget, scanned image uploads (`PNG`/`JPEG`) are stored securely in private storage without paid third-party OCR; users can add brief text notes or upload searchable PDFs/TXT for text extraction.
   - **Supabase Free Tier**: `500 MB` database limit, `1 GB` storage limit (enforced via `5 MB` upload cap and user self-deletion tools), and automatic project pause after **7 consecutive days of zero database activity**.
   - **Vercel Hobby Tier**: Restricted to personal / non-commercial public-interest hosting under Vercel's Hobby Terms of Service.
