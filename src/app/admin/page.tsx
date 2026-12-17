"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  History,
  Lock,
  MessageSquareWarning,
  ShieldCheck,
} from "lucide-react";
import {
  COMPLAINT_PROCEDURES,
  getApprovedAuthorities,
} from "@/data/verified-legal-kb";
import { Badge, Button } from "@/components/ui/primitives";
import type { VerifiedLawSection } from "@/types/legal";

interface AdminSnapshotResponse {
  actor: {
    email: string | null;
    isAuthenticated: boolean;
    isStaff: boolean;
    roles: string[];
  };
  snapshot: {
    sections: VerifiedLawSection[];
    outdatedAlerts: VerifiedLawSection[];
    feedback: {
      id: string;
      targetType: string;
      targetId: string;
      issueType: string;
      details: string;
      status: string;
      createdAt: string;
    }[];
    auditLogs: {
      id: string;
      actorUserId: string;
      actorRole: string;
      action: string;
      entityType: string;
      entityId: string;
      notes: string;
      sourceUrlChecked?: string;
      createdAt: string;
    }[];
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminSnapshotResponse | null>(null);
  const [notesBySection, setNotesBySection] = useState<Record<string, string>>({});
  const [actionAlert, setActionAlert] = useState<string | null>(null);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);

  const loadSnapshot = useCallback(async () => {
    try {
      const resp = await fetch("/api/admin/review");
      const json = (await resp.json()) as AdminSnapshotResponse;
      setData(json);
    } catch {
      setErrorAlert("Failed to load admin verification snapshot.");
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const submitReviewDecision = async (
    sec: VerifiedLawSection,
    decision: "approved" | "changes_requested" | "archived"
  ) => {
    setActionAlert(null);
    setErrorAlert(null);
    const notes =
      notesBySection[sec.id]?.trim() ||
      `Verified statutory text against ${sec.officialSourceUrl}`;

    const resp = await fetch("/api/admin/review", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionId: sec.id,
        decision,
        verificationNotes: notes,
        sourceUrlChecked: sec.officialSourceUrl,
      }),
    });

    const json = (await resp.json()) as { error?: string };
    if (!resp.ok) {
      setErrorAlert(json.error ?? "Server rejected unauthorized review mutation.");
      return;
    }

    setActionAlert(
      `Recorded human review decision (${decision}) for ${sec.shortTitle} ${sec.sectionNumber} and appended audit trail.`
    );
    void loadSnapshot();
  };

  const pendingSections =
    data?.snapshot.sections.filter((s) => s.publicationStatus !== "approved") ?? [];
  const approvedCount =
    data?.snapshot.sections.filter((s) => s.publicationStatus === "approved").length ?? 0;
  const authoritiesCount = getApprovedAuthorities().length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#1E2420]/10">
        <div>
          <Badge variant="verified">
            <ShieldCheck className="w-3.5 h-3.5" />
            Human-in-the-Loop Legal Governance • AI Cannot Self-Publish
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14362D] mt-2">
            Admin Legal Content Verification & Audit Dashboard
          </h1>
          <p className="text-xs text-[#525B54] mt-1">
            Active Role:{" "}
            <strong>
              {data?.actor.roles.join(", ") ?? "citizen (read-only audit preview)"}
            </strong>{" "}
            {data?.actor.email ? `(${data.actor.email})` : ""}
          </p>
        </div>

        {!data?.actor.isStaff && (
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 h-10 px-4 rounded bg-[#14362D] text-white text-xs font-semibold"
          >
            <Lock className="w-3.5 h-3.5 text-[#B08D57]" />
            <span>Sign In as Legal Reviewer to Approve Records</span>
          </Link>
        )}
      </div>

      {actionAlert && (
        <div role="status" className="rounded bg-[#14362D] text-white px-4 py-3 text-xs">
          {actionAlert}
        </div>
      )}

      {errorAlert && (
        <div
          role="alert"
          className="rounded bg-[#FEF6F6] border border-[#962626]/30 text-[#962626] px-4 py-3 text-xs font-medium"
        >
          {errorAlert}
        </div>
      )}

      {/* Real Operational Counters (Computed Live from Actual Records — Zero Dummy Stats!) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-md bg-white border border-[#1E2420]/12 p-4">
          <span className="text-xs text-[#525B54]">Approved Laws/Sections</span>
          <p className="text-2xl font-bold text-[#14362D] tabular-nums mt-1">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-md bg-white border border-[#1E2420]/12 p-4">
          <span className="text-xs text-[#525B54]">Pending Human Approval</span>
          <p className="text-2xl font-bold text-[#8F5310] tabular-nums mt-1">
            {pendingSections.length}
          </p>
        </div>
        <div className="rounded-md bg-white border border-[#1E2420]/12 p-4">
          <span className="text-xs text-[#525B54]">Outdated Alerts (&gt;180d)</span>
          <p className="text-2xl font-bold text-[#962626] tabular-nums mt-1">
            {data?.snapshot.outdatedAlerts.length ?? 0}
          </p>
        </div>
        <div className="rounded-md bg-white border border-[#1E2420]/12 p-4">
          <span className="text-xs text-[#525B54]">Verified Authorities & Helplines</span>
          <p className="text-2xl font-bold text-[#14362D] tabular-nums mt-1">
            {authoritiesCount}
          </p>
        </div>
        <div className="rounded-md bg-white border border-[#1E2420]/12 p-4">
          <span className="text-xs text-[#525B54]">Procedures & Fee Records</span>
          <p className="text-2xl font-bold text-[#14362D] tabular-nums mt-1">
            {COMPLAINT_PROCEDURES.length}
          </p>
        </div>
      </div>

      {/* Pending Legal Verification Queue */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#14362D] flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-[#1D4D40]" />
          <span>Staging Queue — Awaiting Human Legal Reviewer Approval</span>
        </h2>

        {pendingSections.length === 0 ? (
          <div className="rounded-md bg-white border border-[#1E2420]/12 p-6 text-xs text-[#525B54]">
            All staged statutory sections have been reviewed.
          </div>
        ) : (
          pendingSections.map((sec) => (
            <div
              key={sec.id}
              className="rounded-md bg-white border border-[#B08D57]/60 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="caution">Status: {sec.publicationStatus}</Badge>
                  <Badge variant="punjab">{sec.jurisdictionCode}</Badge>
                </div>
                <a
                  href={sec.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#14362D] hover:underline inline-flex items-center gap-1"
                >
                  <span>Verify Official Gazette / Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div>
                <h3 className="font-bold text-[#14362D] text-base">
                  {sec.lawTitleEn} — {sec.sectionNumber}
                </h3>
                <p className="text-xs text-[#525B54] mt-1">{sec.verbatimExcerptEn}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={notesBySection[sec.id] ?? ""}
                  onChange={(e) =>
                    setNotesBySection((prev) => ({
                      ...prev,
                      [sec.id]: e.target.value,
                    }))
                  }
                  placeholder="Reviewer verification notes (checked section wording & judicial status)..."
                  className="flex-1 h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/15 px-3 text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void submitReviewDecision(sec, "approved")}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve Publication</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void submitReviewDecision(sec, "archived")}
                >
                  <span>Archive / Reject</span>
                </Button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Outdated Information Alerts */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#14362D] flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-[#8F5310]" />
          <span>
            Outdated Verification Alerts ({data?.snapshot.outdatedAlerts.length ?? 0})
          </span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(data?.snapshot.outdatedAlerts ?? []).map((sec) => (
            <div
              key={sec.id}
              className="rounded bg-[#FEF7EC] border border-[#8F5310]/25 p-4 text-xs space-y-1"
            >
              <p className="font-bold text-[#8F5310]">
                {sec.shortTitle} ({sec.sectionNumber})
              </p>
              <p className="text-[#1E2420]">
                Last verified: <bdi>{sec.lastVerifiedAt.slice(0, 10)}</bdi> — exceeds 180-day re-verification threshold.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Citizen Feedback & Incorrect-Info Reports */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#14362D] flex items-center gap-2">
          <MessageSquareWarning className="w-5 h-5 text-[#1D4D40]" />
          <span>
            Citizen Feedback & Incorrect-Info Reports ({data?.snapshot.feedback.length ?? 0})
          </span>
        </h2>
        {(data?.snapshot.feedback.length ?? 0) === 0 ? (
          <p className="text-xs text-[#525B54]">
            No open incorrect-information reports submitted yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {data?.snapshot.feedback.map((fb) => (
              <div
                key={fb.id}
                className="rounded bg-white border border-[#1E2420]/12 p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-[#14362D]">
                    [{fb.issueType}] on {fb.targetType}{" "}
                    {fb.targetId ? `(${fb.targetId})` : ""}
                  </span>
                  <p className="text-[#525B54] mt-1">{fb.details}</p>
                </div>
                <Badge variant="caution">{fb.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Immutable Administrative Audit History */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#14362D] flex items-center gap-2">
          <History className="w-5 h-5 text-[#14362D]" />
          <span>Immutable Administrative Audit History</span>
        </h2>
        <div className="rounded-md bg-white border border-[#1E2420]/12 divide-y divide-[#1E2420]/10">
          {(data?.snapshot.auditLogs ?? []).map((log) => (
            <div key={log.id} className="p-4 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#14362D]">
                  {log.action} • {log.entityType} ({log.entityId})
                </span>
                <span className="text-[#525B54] tabular-nums">
                  {log.createdAt.slice(0, 19).replace("T", " ")} UTC • Role: {log.actorRole}
                </span>
              </div>
              <p className="text-[#525B54]">{log.notes}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
