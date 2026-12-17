import React from "react";

export const metadata = {
  title: "Terms of Use & Legal Disclaimer",
};

export default function TermsAndDisclaimerPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-[#14362D]">
        Terms of Use & Mandatory Legal Disclaimer
      </h1>

      <div className="rounded-md bg-white border border-[#1E2420]/12 p-6 space-y-4 text-sm leading-relaxed text-[#1E2420]">
        <section className="space-y-1.5">
          <h2 className="font-bold text-[#14362D] text-base">
            1. Not a Law Firm & No Advocate-Client Relationship
          </h2>
          <p>
            HAQ Pakistan AI is a public-interest citizen-rights information and document-preparation platform. It is <strong>not</strong> a licensed Advocate, law firm, or judicial authority, and using this platform does not create an advocate-client relationship or guarantee any legal or court outcome.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-bold text-[#14362D] text-base">
            2. Jurisdictional Boundaries (Phase 1: Punjab & Federal Law)
          </h2>
          <p>
            Phase 1 provincial statutory records cover <strong>Punjab, Pakistan</strong> alongside applicable Federal laws. Provincial legislation varies across Sindh, Khyber Pakhtunkhwa, Balochistan, ICT, Gilgit-Baltistan, and AJK—never assume one province&apos;s statute applies in another jurisdiction.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-bold text-[#14362D] text-base">
            3. Citizen Responsibility When Submitting Complaints
          </h2>
          <p>
            Our Complaint & Application Generator formats only the facts you enter. Before signing or filing any application with a police station, Ombudsman, tribunal, or court, review every date, amount, and statement carefully to confirm 100% factual accuracy. For urgent threats to life or liberty, contact Emergency Helplines (<bdi>15, 1122, 1043, 1099</bdi>) or a qualified Advocate immediately.
          </p>
        </section>
      </div>
    </div>
  );
}
