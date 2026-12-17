"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Flag } from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";

function FeedbackFormContent() {
  const searchParams = useSearchParams();
  const [targetType, setTargetType] = useState(
    searchParams.get("target") || "law_section"
  );
  const [targetId, setTargetId] = useState(searchParams.get("id") || "");
  const [issueType, setIssueType] = useState("outdated_law");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const resp = await fetch("/api/admin/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType,
        targetId,
        issueType,
        details,
      }),
    });
    const data = (await resp.json()) as { error?: string };
    if (!resp.ok) {
      setErrorMsg(data.error ?? "Please provide at least 10 characters of detail.");
      return;
    }
    setSubmitted(true);
    setDetails("");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="space-y-2">
        <Badge variant="verified">
          <Flag className="w-3.5 h-3.5" />
          Public Legal Accuracy Safeguard
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#14362D]">
          Report Outdated Law, Wrong Contact, or AI Issue
        </h1>
        <p className="text-sm text-[#525B54]">
          Help keep HAQ Pakistan AI accurate. Every report enters our human legal reviewer queue for verification against official gazettes.
        </p>
      </div>

      {submitted && (
        <div
          role="status"
          className="rounded bg-[#14362D] text-white p-4 text-sm flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#B08D57]" />
          <span>Thank you—your accuracy report has been logged for human review.</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded bg-[#FEF6F6] border border-[#962626]/30 text-[#962626] p-4 text-sm flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-md bg-white border border-[#1E2420]/12 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="fb-target" className="block text-xs font-bold mb-1">
              Content Area
            </label>
            <select
              id="fb-target"
              value={targetType}
              onChange={(e) => setTargetType(e.target.value)}
              className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/15 px-3 text-xs"
            >
              <option value="law_section">Law or Section Summary</option>
              <option value="authority">Authority Contact / Helpline</option>
              <option value="ai_message">Ask Haq AI Response</option>
              <option value="procedure">Filing Procedure / Fee Record</option>
              <option value="general">General Feedback</option>
            </select>
          </div>

          <div>
            <label htmlFor="fb-issue" className="block text-xs font-bold mb-1">
              Issue Category
            </label>
            <select
              id="fb-issue"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/15 px-3 text-xs"
            >
              <option value="outdated_law">Recent Statutory Amendment / Repeal</option>
              <option value="wrong_contact">Changed Helpline or Office Address</option>
              <option value="incorrect_citation">Citation / Jurisdiction Error</option>
              <option value="translation_issue">Urdu / English Translation Clarification</option>
              <option value="ux_bug">Technical / Accessibility Bug</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="fb-id" className="block text-xs font-bold mb-1">
            Section / Record Reference (Optional)
          </label>
          <input
            id="fb-id"
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            placeholder="e.g. sec-punjab-rent-15 or 1787"
            className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/15 px-3 text-xs"
          />
        </div>

        <div>
          <label htmlFor="fb-details" className="block text-xs font-bold mb-1">
            What Needs Correction? (Do not include sensitive personal CNICs) *
          </label>
          <textarea
            id="fb-details"
            rows={4}
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe the amendment, official gazette reference, or contact correction..."
            className="w-full rounded bg-[#FAF8F3] border border-[#1E2420]/15 p-3 text-xs"
          />
        </div>

        <Button type="submit" className="w-full">
          Submit Accuracy Report
        </Button>
      </form>
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto p-10">Loading...</div>}>
      <FeedbackFormContent />
    </Suspense>
  );
}
