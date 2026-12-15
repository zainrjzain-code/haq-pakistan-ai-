# Server API Reference — HAQ Pakistan AI

All endpoints validate inputs via **Zod**, enforce sliding-window rate limits, never leak stack traces or credentials, and apply strict server-side authorization.

## 1. `POST /api/chat` — Ask Haq AI Guided Legal Pipeline
- **Body**:
  ```json
  {
    "message": "Police station in Lahore refuses to register my FIR",
    "language": "en",
    "province": "PK-PB",
    "district": "Lahore",
    "history": []
  }
  ```
- **Security**: Automatically scrubs CNICs, phone numbers, emails, IBANs, and street addresses; blocks prompt-injection attempts; filters statutes by jurisdiction and `publication_status = 'approved'`; post-validates every citation ID.
- **Returns**: `200 OK` with `{ guidance, privacyMeta }`, `400` on validation failure, `429` on rate limit.

## 2. `POST /api/complaints/generate` — Bilingual Document Builder
- **Body**: `ComplaintGenerateSchema` (`templateType`, `language: "en" | "ur"`, `authorityName`, `applicantName`, `userProvidedFacts`, `reliefRequested`, etc.).
- **Guarantee**: Separates verbatim citizen-supplied facts from structural statutory framing; never invents facts.

## 3. `GET / POST /api/documents/analyze` — Private Document Analyzer
- **`POST` (`multipart/form-data`)**: `file` (`<= 5 MB`, magic-byte verified `PDF`, `PNG`, `JPEG`, or `TXT`), `userNotes`, `aiConsent` (`"true" | "false"`).
- **Privacy**: External LLM summarization runs **only** if `aiConsent === "true"` and only on PII-redacted text.
- **`GET`**: Lists current user's uploaded documents with short-lived (`300s`) HMAC-signed download URLs.

## 4. `GET /api/documents/[id]/download?token=...` — Signed Private Download
- Verifies HMAC signature, expiry timestamp, and owner `userId`. Returns `403 Forbidden` if expired, tampered, or accessed by another session.

## 5. `GET / POST / PATCH /api/cases` — Saved Cases & Bookmarked Authorities
- Owner-isolated CRUD for citizen cases, action checklist toggles, and bookmarked authorities.

## 6. `GET / POST / PATCH / DELETE /api/admin/review` — Governance, Feedback & Data Erasure
- **`POST`**: Public submission of outdated-law or incorrect-contact reports (`FeedbackSubmissionSchema`).
- **`DELETE`**: Self-service permanent deletion of all private citizen cases, documents, and saved authorities for the active user/session.
- **`GET`**: Returns governance counters, staging queue, outdated alerts (`>180 days`), feedback queue, and audit logs.
- **`PATCH`**: **RBAC-protected (`legal_reviewer` / `admin` / `super_admin` only — returns `403` otherwise)** human approval or archival of staged statutory records with immutable audit logging.
