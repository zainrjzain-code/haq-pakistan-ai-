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
  ShieldCheck,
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
  { code: "PK-PB", label: "Punjab (Phase 1 Full Statutory Coverage)" },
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#202923]/10">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="verified">
              <ShieldCheck className="w-3.5 h-3.5" />
              PII Auto-Redaction Active • Zero-Hallucination Citation Validator
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#123C32] mt-2">
            {language === "ur"
              ? "حق اے آئی — تصدیق شدہ قانونی معاون"
              : "Ask Haq AI — Guided Citizen Legal Assistant"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <label htmlFor="province-select" className="sr-only">
              Select Jurisdiction
            </label>
            <select
              id="province-select"
              value={province}
              onChange={(e) => setProvince(e.target.value as JurisdictionCode)}
              className="h-10 rounded-xl bg-white border border-[#202923]/15 px-3 text-xs font-medium text-[#202923]"
            >
              {PROVINCE_OPTIONS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="district-input" className="sr-only">
              City or District
            </label>
            <input
              id="district-input"
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="City / District (e.g. Lahore)"
              className="h-10 w-40 rounded-xl bg-white border border-[#202923]/15 px-3 text-xs text-[#202923]"
            />
          </div>
        </div>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="mt-4 rounded-xl bg-[#123C32] text-white px-4 py-3 text-sm font-medium flex items-center justify-between"
        >
          <span>{toastMsg}</span>
          <Link href="/dashboard" className="text-[#C9A96E] underline text-xs">
            Open My Cases
          </Link>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-[#FEF6F6] border border-[#9E2A2B]/30 text-[#9E2A2B] px-4 py-3 text-sm flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Split Workspace: Conversation (Left/Start) + 8-Stage Legal Inspector (Right/End) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Conversation Column */}
        <div className="lg:col-span-5 flex flex-col rounded-2xl bg-white border border-[#202923]/12 overflow-hidden min-h-[540px]">
          <div className="p-4 border-b border-[#202923]/8 bg-[#F8F7F2]/60">
            <p className="text-xs text-[#4C5850]">
              {language === "ur"
                ? "اپنا مسئلہ اردو، رومن اردو یا انگریزی میں لکھیں۔ شناختی کارڈ اور فون نمبر خودکار طور پر چھپا دیے جاتے ہیں۔"
                : "Describe your situation in English, Roman Urdu, or Urdu. Switching languages at the top preserves your full session."}
            </p>
          </div>

          <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[460px]">
            {turns.length === 0 && !loading && (
              <div className="space-y-3 py-4">
                <p className="text-sm font-semibold text-[#123C32]">
                  {language === "ur"
                    ? "فوری آغاز کے لیے کوئی مثال منتخب کریں:"
                    : "Select an everyday situation or type your own below:"}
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
                    className="w-full text-start text-xs p-3 rounded-xl bg-[#F8F7F2] hover:bg-[#EFECE4] border border-[#202923]/10 text-[#202923] transition-colors cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            )}

            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`rounded-2xl p-3.5 text-sm ${
                  turn.role === "user"
                    ? "bg-[#123C32] text-white ms-6"
                    : "bg-[#F8F7F2] text-[#202923] border border-[#202923]/10 me-4 cursor-pointer"
                }`}
                onClick={() => {
                  if (turn.guidance) setActiveGuidance(turn.guidance);
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-semibold opacity-75">
                    {turn.role === "user" ? "Citizen" : "Haq Legal Engine"}
                  </span>
                  {turn.piiRedactedCount ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#1B5545]/15 text-[#123C32] font-medium">
                      {turn.piiRedactedCount} PII masked
                    </span>
                  ) : null}
                </div>
                <p className="whitespace-pre-line leading-relaxed">{turn.text}</p>
              </div>
            ))}

            {loading && (
              <div className="space-y-2 p-3 rounded-2xl bg-[#F8F7F2]">
                <div className="flex items-center gap-2 text-xs font-medium text-[#1B5545]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    Checking jurisdiction, verified statutes & citation validity...
                  </span>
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
            className="p-3 border-t border-[#202923]/10 bg-white flex items-end gap-2"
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
              className="flex-1 resize-none rounded-xl border border-[#202923]/15 bg-[#F8F7F2] px-3 py-2 text-sm text-[#202923] focus:outline-none focus:border-[#123C32]"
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

        {/* 8-Stage Grounded Resolution & Citations Inspector */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#202923]/12 p-5 sm:p-7">
          {!activeGuidance && !loading ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4 space-y-3">
              <span className="w-12 h-12 rounded-2xl bg-[#123C32]/10 text-[#123C32] flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </span>
              <h2 className="text-lg font-bold text-[#123C32]">
                {language === "ur"
                  ? "تصدیق شدہ قانونی تجزیہ اور عملی اقدامات یہاں ظاہر ہوں گے"
                  : "Structured Verified Law, Rights & Action Plan"}
              </h2>
              <p className="text-sm text-[#4C5850] max-w-md">
                {language === "ur"
                  ? "جب آپ اپنا مسئلہ بیان کریں گے تو متعلقہ قانون کی دفعہ، آپ کے حقوق، سرکاری ادارہ، ہیلپ لائن اور تحریری درخواست کا بٹن یہاں کھل جائے گا۔"
                  : "Submit your situation on the left to view verified statutory citations, jurisdiction checks, step-by-step actions, and one-click complaint drafting."}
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
              {/* Epistemic Tier & Jurisdiction Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#202923]/10">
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
                      ? "Verified Legal Information"
                      : activeGuidance.epistemicTier === "clarification"
                        ? "Clarification Needed First"
                        : "Limitation / Unverified Scope Disclosed"}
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
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#123C32] text-white text-xs font-semibold hover:bg-[#1B5545]"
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
                <h2 className="text-xl font-bold text-[#123C32]">
                  {activeGuidance.problemSummary}
                </h2>
                {activeGuidance.unverifiedLimitationsNotice && (
                  <p className="mt-2 rounded-xl bg-[#FEF6EC] border border-[#9A5B13]/25 p-3 text-xs text-[#9A5B13]">
                    <strong>Transparency Notice:</strong>{" "}
                    {activeGuidance.unverifiedLimitationsNotice}
                  </p>
                )}
              </div>

              {/* Stage 2: Clarification Questions */}
              {activeGuidance.clarificationQuestions.length > 0 && (
                <div className="rounded-xl bg-[#F8F7F2] border border-[#202923]/10 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1B5545] mb-2">
                    {language === "ur"
                      ? "اہم وضاحتی نکات (تصدیق کر لیں)"
                      : "Key Clarification Facts to Confirm"}
                  </h3>
                  <ul className="list-disc ps-5 space-y-1 text-sm text-[#202923]">
                    {activeGuidance.clarificationQuestions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Stage 3 & 4: Verified Law & Citizen Rights */}
              {activeGuidance.verifiedLawExplanation && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#123C32]">
                    {language === "ur"
                      ? "متعلقہ تصدیق شدہ قانون"
                      : "Applicable Verified Law"}
                  </h3>
                  <p className="text-sm text-[#202923] whitespace-pre-line leading-relaxed bg-[#F8F7F2] p-4 rounded-xl border border-[#1B5545]/20">
                    {activeGuidance.verifiedLawExplanation}
                  </p>
                </div>
              )}

              {activeGuidance.citizenRights.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#123C32]">
                    {language === "ur" ? "آپ کے قانونی حقوق" : "Your Statutory Rights"}
                  </h3>
                  <ul className="space-y-2">
                    {activeGuidance.citizenRights.map((right) => (
                      <li
                        key={right}
                        className="flex items-start gap-2.5 text-sm text-[#202923]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#1B5545] shrink-0 mt-1" />
                        <span>{right}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Stage 5: Action Plan */}
              {activeGuidance.actionPlanSteps.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#123C32]">
                    {language === "ur"
                      ? "عملی قانونی اقدامات (مرحلہ وار)"
                      : "Practical Step-by-Step Action Plan"}
                  </h3>
                  <ol className="space-y-2">
                    {activeGuidance.actionPlanSteps.map((step, i) => (
                      <li
                        key={step}
                        className="flex items-start gap-3 rounded-xl bg-[#F8F7F2] p-3 text-sm"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#123C32] text-[#C9A96E] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Stage 6 & 8: Competent Authority & Escalation */}
              {activeGuidance.recommendedAuthority && (
                <div className="rounded-xl bg-[#123C32] text-[#F8F7F2] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#C9A96E] inline-flex items-center gap-1.5">
                      <Building2 className="w-4 h-4" />
                      Competent Government Authority
                    </span>
                    {activeGuidance.recommendedAuthority.helpline && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C9A96E] text-[#123C32]">
                        Helpline:{" "}
                        <bdi>{activeGuidance.recommendedAuthority.helpline}</bdi>
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-white">
                    {activeGuidance.recommendedAuthority.name}
                  </p>
                  {activeGuidance.escalationPath && (
                    <p className="text-xs text-[#F8F7F2]/85 pt-1 border-t border-[#F8F7F2]/15">
                      <strong>Escalation Forum:</strong>{" "}
                      {activeGuidance.escalationPath}
                    </p>
                  )}
                </div>
              )}

              {/* Verified Statutory Citations */}
              {activeGuidance.citations.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#4C5850]">
                    Verified Official Citations ({activeGuidance.citations.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeGuidance.citations.map((cite) => (
                      <div
                        key={cite.sectionId}
                        className="rounded-xl border border-[#C9A96E]/45 bg-[#F8F7F2]/70 p-3.5 text-xs space-y-1.5"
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
                            className="font-semibold text-[#123C32] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Official Source</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <p className="font-bold text-[#123C32]">
                          {cite.lawTitle} — <bdi>{cite.sectionNumber}</bdi>
                        </p>
                        <p className="text-[#4C5850]">{cite.plainSummary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Disclaimer & Report Incorrect Info */}
              <div className="pt-4 border-t border-[#202923]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#4C5850]">
                <p>{activeGuidance.disclaimer}</p>
                <Link
                  href="/feedback?target=ai_message"
                  className="shrink-0 inline-flex items-center gap-1 font-semibold text-[#123C32] hover:underline"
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
