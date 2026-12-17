import React from "react";

export const metadata = {
  title: "Privacy Policy & Citizen Data Protection",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-[#14362D]">
        Privacy Policy & Sensitive Case Protection
      </h1>
      <p className="text-sm text-[#525B54]">
        Effective Date: December 2026 • HAQ Pakistan AI
      </p>

      <div className="rounded-md bg-white border border-[#1E2420]/12 p-6 space-y-4 text-sm leading-relaxed text-[#1E2420]">
        <section className="space-y-1.5">
          <h2 className="font-bold text-[#14362D] text-base">
            1. No Mandatory Registration for Basic Guidance
          </h2>
          <p>
            Citizens can browse Know Your Rights guides, search verified statutes, look up government authorities/helplines, and ask general legal questions without creating an account.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-bold text-[#14362D] text-base">
            2. Automatic Pakistani PII Redaction Before External AI Calls
          </h2>
          <p>
            Before any query is transmitted to an external AI provider, our server-side Privacy Shield automatically detects and masks Pakistani CNIC numbers, mobile/landline phone numbers, IBANs, email addresses, and street/house numbers. Uploaded documents in the Document Analyzer are analyzed locally by default and are never sent to an external AI model unless you explicitly check the opt-in consent box.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-bold text-[#14362D] text-base">
            3. Row Level Security (RLS), Private Storage & No Search Indexing
          </h2>
          <p>
            Saved cases and uploaded documents are isolated per user via PostgreSQL Row Level Security and private storage buckets with short-lived signed download URLs. Private pages (`/dashboard`, `/analyzer`, `/admin`) send `noindex, nofollow` headers and are blocked in `robots.txt`.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-bold text-[#14362D] text-base">
            4. Your Right to Immediate Data Deletion
          </h2>
          <p>
            You can permanently erase all saved cases, bookmarked authorities, and uploaded document files in one click from the <strong>My Cases & Privacy Control</strong> page.
          </p>
        </section>
      </div>
    </div>
  );
}
