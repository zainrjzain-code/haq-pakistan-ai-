"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  FolderKanban,
  PlusCircle,
  ShieldAlert,
  Square,
  Trash2,
} from "lucide-react";
import { getApprovedAuthorities } from "@/data/verified-legal-kb";
import { Badge, Button } from "@/components/ui/primitives";
import { useLanguage } from "@/lib/i18n/language-context";
import type { CitizenCaseRecord } from "@/types/legal";

export default function CitizenDashboardPage() {
  const { language } = useLanguage();
  const [cases, setCases] = useState<CitizenCaseRecord[]>([]);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [actorEmail, setActorEmail] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const resp = await fetch("/api/cases");
      const data = (await resp.json()) as {
        actor?: { email: string | null };
        cases?: CitizenCaseRecord[];
        savedAuthoritySlugs?: string[];
      };
      setActorEmail(data.actor?.email ?? null);
      setCases(data.cases ?? []);
      setSavedSlugs(data.savedAuthoritySlugs ?? []);
    } catch {
      // Ignore transient error
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleToggleStep = async (caseId: string, actionId: string) => {
    const resp = await fetch("/api/cases", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId, actionId }),
    });
    if (resp.ok) {
      void loadDashboard();
    }
  };

  const handleEraseAllData = async () => {
    const resp = await fetch("/api/admin/review", { method: "DELETE" });
    if (resp.ok) {
      setCases([]);
      setSavedSlugs([]);
      setConfirmDelete(false);
      setStatusNotice(
        "All private saved cases, uploaded document blobs, and bookmarked authorities for your session have been permanently deleted."
      );
    }
  };

  const savedAuthorities = getApprovedAuthorities().filter((a) =>
    savedSlugs.includes(a.slug)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1E2420]/10">
        <div>
          <Badge variant="verified">
            <FolderKanban className="w-3.5 h-3.5" />
            Private Citizen Workspace • Owner-Isolated Records
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14362D] mt-2">
            {language === "ur"
              ? "میرے محفوظ کیسز، ادارے اور پرائیویسی کنٹرول"
              : "My Saved Cases, Authorities & Privacy Control"}
          </h1>
          <p className="text-xs text-[#525B54] mt-1">
            {actorEmail
              ? `Signed in via Supabase Auth as ${actorEmail}`
              : "Active Protected Guest Workspace (Sign in anytime to sync across devices)"}
          </p>
        </div>

        <Link
          href="/ask"
          className="inline-flex items-center gap-2 h-11 px-5 rounded bg-[#14362D] text-white text-sm font-semibold hover:bg-[#1D4D40]"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{language === "ur" ? "نیا کیس شروع کریں" : "New Legal Guidance"}</span>
        </Link>
      </div>

      {statusNotice && (
        <div
          role="status"
          className="rounded bg-[#14362D] text-white px-4 py-3 text-sm"
        >
          {statusNotice}
        </div>
      )}

      {/* Saved Cases & Next Steps Tracker */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#14362D]">
          Saved Cases & Suggested Next Steps ({cases.length})
        </h2>

        {cases.length === 0 ? (
          <div className="rounded-md bg-white border border-[#1E2420]/12 p-10 text-center space-y-3">
            <p className="font-semibold text-[#14362D]">
              No saved cases yet.
            </p>
            <p className="text-xs text-[#525B54] max-w-md mx-auto">
              Use Ask Haq AI to analyze a dispute and click &ldquo;Save Case&rdquo; to track your evidence, complaint submissions, and escalation deadlines here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {cases.map((c) => (
              <div
                key={c.id}
                className="rounded-md bg-white border border-[#1E2420]/12 p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="punjab">
                    {c.jurisdictionCode} • {c.district}
                  </Badge>
                  <Badge variant="verified">{c.status.replace("_", " ")}</Badge>
                </div>
                <h3 className="font-bold text-[#14362D] text-base">{c.title}</h3>
                <p className="text-xs text-[#525B54] bg-[#FAF8F3] p-3 rounded">
                  {c.factsSummaryUser}
                </p>

                {c.actions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#14362D]">
                      Action Checklist
                    </p>
                    {c.actions.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => void handleToggleStep(c.id, act.id)}
                        className="w-full text-start flex items-start gap-2.5 text-xs p-2 rounded-lg hover:bg-[#FAF8F3] cursor-pointer"
                      >
                        {act.isCompleted ? (
                          <CheckSquare className="w-4 h-4 text-[#1D4D40] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#525B54] shrink-0 mt-0.5" />
                        )}
                        <span
                          className={
                            act.isCompleted
                              ? "line-through text-[#525B54]"
                              : "text-[#1E2420]"
                          }
                        >
                          {act.title}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Authorities */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#14362D]">
          Bookmarked Government Authorities ({savedAuthorities.length})
        </h2>
        {savedAuthorities.length === 0 ? (
          <p className="text-xs text-[#525B54]">
            Bookmark relevant offices from the{" "}
            <Link href="/authorities" className="text-[#14362D] underline font-semibold">
              Authority & Helpline Directory
            </Link>{" "}
            for quick access.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedAuthorities.map((a) => (
              <div
                key={a.id}
                className="rounded bg-white border border-[#1E2420]/12 p-4 space-y-1.5"
              >
                <p className="font-bold text-sm text-[#14362D]">{a.nameEn}</p>
                {a.contacts[0]?.helplineNumber && (
                  <p className="text-xs font-semibold text-[#1D4D40]">
                    Helpline: <bdi>{a.contacts[0].helplineNumber}</bdi>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Module 17: User Account & Right-to-Delete Private Data */}
      <section className="rounded-md bg-[#FEF6F6] border border-[#962626]/25 p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#962626]">
          <ShieldAlert className="w-5 h-5" />
          <h2 className="font-bold text-base">
            Privacy & One-Click Data Erasure (Right to Delete)
          </h2>
        </div>
        <p className="text-xs text-[#1E2420]/85 max-w-2xl leading-relaxed">
          Legal disputes contain sensitive personal details. You can permanently purge all saved cases, action checklists, uploaded private documents, and bookmarked authorities associated with your account/session at any time.
        </p>

        {!confirmDelete ? (
          <Button
            type="button"
            variant="emergency"
            size="sm"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete My Private Data</span>
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="button"
              variant="emergency"
              size="sm"
              onClick={() => void handleEraseAllData()}
            >
              Confirm Permanent Deletion
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
