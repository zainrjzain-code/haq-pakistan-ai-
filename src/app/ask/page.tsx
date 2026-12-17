"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookmarkPlus,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileSignature,
  Flag,
  HelpCircle,
  Loader2,
  Send,
} from "lucide-react";
import { Badge, Button, Skeleton } from "@/components/ui/primitives";
import { useLanguage } from "@/lib/i18n/language-context";
import type { JurisdictionCode, StructuredLegalGuidance } from "@/types/legal";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  guidance?: StructuredLegalGuidance;
  piiRedactedCount?: number;
}

const PROVINCE_OPTIONS: { code: JurisdictionCode; label: string }[] = [
  { code: "PK-PB", label: "Punjab (Federal + Provincial Law)" },
  { code: "PK-ICT", label: "Islamabad Capital Territory (Federal Law)" },
  { code: "PK-SD", label: "Sindh (Federal Law Only in Phase 1)" },
  { code: "PK-KP", label: "Khyber Pakhtunkhwa (Federal Law Only in Phase 1)" },
  { code: "PK-BA", label: "Balochistan (Federal Law Only in Phase 1)" },
];

function AskHaqWorkspace() {
  const searchParams = useSearchParams();
  const { language } = useLanguage();

  const [province, setProvince] = useState<JurisdictionCode>("PK-PB");
  const [district, setDistrict] = useState("Lahore");
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [activeGuidance, setActiveGuidance] = useState<StructuredLegalGuidance | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const autoRanRef = useRef(false);

  const sendMessage = useCallback(
    async (textToSend: string) => {
      const clean = textToSend.trim();
      if (!clean || loading) return;
      setErrorMsg(null);
      setLoading(true);

      const userTurn: ChatTurn = {
        id: `u-${Date.now()}`,
        role: "user",
        text: clean,
      };
      setTurns((prev) => [...prev, userTurn]);
      setInput("");

      try {
        const historyPayload = turns.slice(-6).map((t) => ({
          role: t.role,
          content: t.text,
        }));

        const resp = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: clean,
            language,
            province,
            district,
            history: historyPayload,
          }),
        });

        const data = (await resp.json()) as {
          error?: string;
          guidance?: StructuredLegalGuidance;
          privacyMeta?: { piiRedactedCount?: number };
        };

        if (!resp.ok || !data.guidance) {
          throw new Error(data.error ?? "Unable to retrieve legal guidance.");
        }

        const assistantTurn: ChatTurn = {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            data.guidance.verifiedLawExplanation ||
            data.guidance.problemSummary,
          guidance: data.guidance,
          piiRedactedCount: data.privacyMeta?.piiRedactedCount ?? 0,
        };

        setTurns((prev) => [...prev, assistantTurn]);
        setActiveGuidance(data.guidance);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Network error occurred."
        );
      } finally {
        setLoading(false);
      }
    },
    [district, language, loading, province, turns]
  );

  useEffect(() => {
    const initialQ = searchParams.get("q");
    if (initialQ && !autoRanRef.current) {
      autoRanRef.current = true;
      void sendMessage(initialQ);
    }
  }, [searchParams, sendMessage]);

  const handleSaveCase = async () => {
    if (!activeGuidance) return;
    try {
      const lastUser = [...turns].reverse().find((t) => t.role === "user");
      const resp = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: activeGuidance.problemSummary.slice(0, 140),
          categorySlug: activeGuidance.categorySlug || "police-and-fundamental-rights",
          jurisdictionCode:
            activeGuidance.detectedJurisdiction === "UNKNOWN"
              ? province
              : activeGuidance.detectedJurisdiction,
          district: district || "Lahore",
          factsSummaryUser: lastUser?.text || activeGuidance.problemSummary,
          primaryAuthoritySlug: activeGuidance.recommendedAuthority?.slug,
          actionSteps: activeGuidance.actionPlanSteps,
        }),
      });
      if (!resp.ok) throw new Error("Could not save case.");
      setToastMsg(
        language === "ur"
          ? "کیس آپ کے ڈیش بورڈ میں محفوظ ہو گیا ہے!"
          : "Case & action checklist saved to My Cases!"
      );
      setTimeout(() => setToastMsg(null), 4000);
    } catch {
      setErrorMsg("Unable to save case right now.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header & Jurisdiction Context Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#1E2420]/12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4D40]">
            Guided Citizen Legal Service • Automatic PII Masking Active
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#14362D] mt-1">
            {language === "ur"
              ? "حق پاکستان — قانونی رہنمائی سروس"
              : "Ask Haq — Guided Legal Information"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <label htmlFor="province-select" className="block text-[11px] font-medium text-[#525B54] mb-1">
              Jurisdiction
            </label>
            <select
              id="province-select"
              value={province}
              onChange={(e) => setProvince(e.target.value as JurisdictionCode)}
              className="h-9 rounded border border-[#1E2420]/20 bg-white px-3 text-xs font-medium text-[#1E2420]"
            >
              {PROVINCE_OPTIONS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="district-input" className="block text-[11px] font-medium text-[#525B54] mb-1">
              City / District
            </label>
            <input
              id="district-input"
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g. Lahore"
              className="h-9 w-36 rounded border border-[#1E2420]/20 bg-white px-3 text-xs text-[#1E2420]"
            />
          </div>
        </div>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="mt-4 rounded border border-[#14362D] bg-[#14362D] text-white px-4 py-2.5 text-sm flex items-center justify-between"
        >
          <span>{toastMsg}</span>
          <Link href="/dashboard" className="text-[#D6B882] underline text-xs font-semibold">
            Open My Cases
          </Link>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded bg-[#FEF6F6] border border-[#962626]/30 text-[#962626] px-4 py-2.5 text-sm flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Split Workspace: Inquiry Thread (Start) + Verified Statutory Brief (End) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        <div className="lg:col-span-5 flex flex-col rounded-md bg-white border border-[#1E2420]/15 overflow-hidden min-h-[540px]">
          <div className="px-4 py-3 border-b border-[#1E2420]/10 bg-[#FAF8F3]">
            <p className="text-xs text-[#525B54]">
              {language === "ur"
                ? "اپنا مسئلہ اردو، رومن اردو یا انگریزی میں لکھیں۔ شناختی کارڈ اور فون نمبر خودکار طور پر چھپا دیے جاتے ہیں۔"
                : "Write in English, Roman Urdu, or Urdu. CNICs and phone numbers are masked before processing."}
            </p>
          </div>

          <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[460px]">
            {turns.length === 0 && !loading && (
              <div className="space-y-2.5 py-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525B54]">
                  {language === "ur" ? "مثال کے سوالات:" : "Common Citizen Inquiries"}
                </p>
                {[
                  "Police station in Lahore is refusing to register my theft FIR",
                  "Makan malik Lahore mein baghair notice ghar khali karwa raha hai",
                  "لیسکو بجلی کا بہت زیادہ غلط بل آ گیا ہے، مفت شکایت کیسے کروں؟",
                  "Shopkeeper sold a defective AC in Faisalabad and refuses warranty refund",
                  "My employer in Punjab has withheld 2 months of salary",
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => void sendMessage(sample)}
                    className="w-full text-start text-xs p-3 rounded border border-[#1E2420]/12 bg-[#FAF8F3] hover:border-[#14362D] text-[#1E2420] transition-colors cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            )}

            {turns.map((turn) => (
              <div
                key={turn.id}
                onClick={() => {
                  if (turn.guidance) setActiveGuidance(turn.guidance);
                }}
                className={`rounded-md p-3.5 text-sm ${
                  turn.role === "user"
                    ? "bg-[#14362D] text-white ms-6"
                    : "bg-[#FAF8F3] text-[#1E2420] border border-[#1E2420]/12 me-4 cursor-pointer"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-semibold opacity-75">
                    {turn.role === "user" ? "Citizen Inquiry" : "Verified Legal Guidance"}
                  </span>
                  {turn.piiRedactedCount ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#1D4D40]/15 text-[#14362D] font-medium">
                      {turn.piiRedactedCount} PII masked
                    </span>
                  ) : null}
                </div>
                <p className="whitespace-pre-line leading-relaxed">{turn.text}</p>
              </div>
            ))}

            {loading && (
              <div className="space-y-2 p-3 rounded bg-[#FAF8F3] border border-[#1E2420]/10">
                <div className="flex items-center gap-2 text-xs font-medium text-[#1D4D40]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Reviewing jurisdiction & verified statutory records...</span>
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="p-3 border-t border-[#1E2420]/12 bg-white flex items-end gap-2"
          >
            <label htmlFor="ask-haq-textarea" className="sr-only">
              Your legal or citizen-rights question
            </label>
            <textarea
              id="ask-haq-textarea"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "ur"
                  ? "اپنا مسئلہ یہاں لکھیں..."
                  : "Describe what happened, which city, and any written proof..."
              }
              className="flex-1 resize-none rounded border border-[#1E2420]/20 bg-[#FAF8F3] px-3 py-2 text-sm text-[#1E2420] focus:outline-none focus:border-[#14362D]"
            />
            <Button
              type="submit"
              disabled={loading || input.trim().length < 3}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>

        {/* Legal Brief & Citations Pane */}
        <div className="lg:col-span-7 rounded-md bg-white border border-[#1E2420]/15 p-5 sm:p-7">
          {!activeGuidance && !loading ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4 space-y-3">
              <HelpCircle className="w-8 h-8 text-[#14362D]/50" />
              <h2 className="font-editorial text-xl font-semibold text-[#14362D]">
                {language === "ur"
                  ? "تصدیق شدہ قانونی خلاصہ اور عملی مراحل یہاں ظاہر ہوں گے"
                  : "Verified Law, Rights & Procedural Brief"}
              </h2>
              <p className="text-sm text-[#525B54] max-w-md">
                {language === "ur"
                  ? "اپنا مسئلہ بیان کریں تاکہ متعلقہ قانون، سرکاری ادارہ اور درخواست کا طریقہ یہاں دکھایا جا سکے۔"
                  : "Submit your inquiry to inspect applicable verified statutes, your rights, the competent authority, and next steps."}
              </p>
            </div>
          ) : loading && !activeGuidance ? (
            <div className="space-y-4">
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : activeGuidance ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#1E2420]/12">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      activeGuidance.epistemicTier === "verified"
                        ? "verified"
                        : "caution"
                    }
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeGuidance.epistemicTier === "verified"
                      ? "Verified Statutory Record"
                      : activeGuidance.epistemicTier === "clarification"
                        ? "Clarification Needed"
                        : "Scope Limitation Disclosed"}
                  </Badge>
                  <Badge variant="punjab">
                    Jurisdiction: {activeGuidance.detectedJurisdiction}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleSaveCase()}
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>{language === "ur" ? "کیس محفوظ کریں" : "Save Case"}</span>
                  </Button>
                  {activeGuidance.recommendedComplaintTemplate && (
                    <Link
                      href={`/complaints?template=${activeGuidance.recommendedComplaintTemplate}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#14362D] text-white text-xs font-semibold hover:bg-[#1D4D40]"
                    >
                      <FileSignature className="w-3.5 h-3.5" />
                      <span>
                        {language === "ur" ? "درخواست بنائیں" : "Generate Complaint"}
                      </span>
                    </Link>
                  )}
                </div>
              </div>

              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#14362D]">
                  {activeGuidance.problemSummary}
                </h2>
                {activeGuidance.unverifiedLimitationsNotice && (
                  <p className="mt-2 rounded bg-[#FEF7EC] border border-[#8F5310]/25 p-3 text-xs text-[#8F5310]">
                    <strong>Limitation Notice:</strong>{" "}
                    {activeGuidance.unverifiedLimitationsNotice}
                  </p>
                )}
              </div>

              {activeGuidance.clarificationQuestions.length > 0 && (
                <div className="rounded bg-[#FAF8F3] border border-[#1E2420]/12 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1D4D40] mb-2">
                    {language === "ur" ? "اہم وضاحتی نکات" : "Facts to Confirm"}
                  </h3>
                  <ul className="list-disc ps-5 space-y-1 text-sm text-[#1E2420]">
                    {activeGuidance.clarificationQuestions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeGuidance.verifiedLawExplanation && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#525B54]">
                    {language === "ur" ? "متعلقہ تصدیق شدہ قانون" : "Applicable Law"}
                  </h3>
                  <p className="text-sm text-[#1E2420] whitespace-pre-line leading-relaxed bg-[#FAF8F3] p-4 rounded border border-[#1D4D40]/20">
                    {activeGuidance.verifiedLawExplanation}
                  </p>
                </div>
              )}

              {activeGuidance.citizenRights.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#525B54]">
                    {language === "ur" ? "آپ کے قانونی حقوق" : "Your Statutory Rights"}
                  </h3>
                  <ul className="space-y-2">
                    {activeGuidance.citizenRights.map((right) => (
                      <li
                        key={right}
                        className="flex items-start gap-2 text-sm text-[#1E2420]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#1D4D40] shrink-0 mt-1" />
                        <span>{right}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeGuidance.actionPlanSteps.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#525B54]">
                    {language === "ur" ? "عملی اقدامات" : "Recommended Next Steps"}
                  </h3>
                  <ol className="divide-y divide-[#1E2420]/10 border border-[#1E2420]/12 rounded bg-[#FAF8F3]">
                    {activeGuidance.actionPlanSteps.map((step, i) => (
                      <li key={step} className="flex items-start gap-3 p-3 text-sm">
                        <span className="font-bold text-[#14362D] tabular-nums shrink-0">
                          {String(i + 1).padStart(2, "0")}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {activeGuidance.recommendedAuthority && (
                <div className="rounded bg-[#14362D] text-[#FAF8F3] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#D6B882] inline-flex items-center gap-1.5">
                      <Building2 className="w-4 h-4" />
                      Competent Authority
                    </span>
                    {activeGuidance.recommendedAuthority.helpline && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#B08D57] text-[#14362D]">
                        Helpline: <bdi>{activeGuidance.recommendedAuthority.helpline}</bdi>
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-white">
                    {activeGuidance.recommendedAuthority.name}
                  </p>
                  {activeGuidance.escalationPath && (
                    <p className="text-xs text-[#FAF8F3]/85 pt-1 border-t border-[#FAF8F3]/15">
                      <strong>Escalation:</strong> {activeGuidance.escalationPath}
                    </p>
                  )}
                </div>
              )}

              {activeGuidance.citations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#525B54]">
                    Verified Official Citations ({activeGuidance.citations.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeGuidance.citations.map((cite) => (
                      <div
                        key={cite.sectionId}
                        className="rounded border border-[#1E2420]/15 bg-[#FAF8F3] p-3.5 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant={
                              cite.jurisdictionCode === "PK-FED"
                                ? "federal"
                                : "punjab"
                            }
                          >
                            {cite.jurisdictionCode}
                          </Badge>
                          <a
                            href={cite.officialSourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#14362D] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Source</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <p className="font-bold text-[#14362D]">
                          {cite.lawTitle} — <bdi>{cite.sectionNumber}</bdi>
                        </p>
                        <p className="text-[#525B54]">{cite.plainSummary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#1E2420]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#525B54]">
                <p>{activeGuidance.disclaimer}</p>
                <Link
                  href="/feedback?target=ai_message"
                  className="shrink-0 inline-flex items-center gap-1 font-semibold text-[#14362D] hover:underline"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report Issue</span>
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function AskPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Skeleton className="h-12 w-72 mb-6" />
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <AskHaqWorkspace />
    </Suspense>
  );
}
