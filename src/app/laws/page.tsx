"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Flag,
  Scale,
  Search,
} from "lucide-react";
import {
  getApprovedLawSections,
  RIGHTS_CATEGORIES,
} from "@/data/verified-legal-kb";
import { Badge } from "@/components/ui/primitives";
import { useLanguage } from "@/lib/i18n/language-context";

function VerifiedLawsContent() {
  const searchParams = useSearchParams();
  const { language } = useLanguage();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [jurisdictionFilter, setJurisdictionFilter] = useState<"ALL" | "PK-FED" | "PK-PB">("ALL");
  const [categoryFilter, setCategoryFilter] = useState(
    searchParams.get("category") || "all"
  );

  // Citizens see ONLY human-approved statutes
  const approvedSections = useMemo(() => getApprovedLawSections(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return approvedSections.filter((sec) => {
      if (jurisdictionFilter !== "ALL" && sec.jurisdictionCode !== jurisdictionFilter) {
        return false;
      }
      if (categoryFilter !== "all" && sec.categorySlug !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        sec.lawTitleEn,
        sec.lawTitleUr,
        sec.shortTitle,
        sec.sectionNumber,
        sec.headingEn,
        sec.headingUr,
        sec.verbatimExcerptEn,
        sec.plainSummary.en,
        sec.plainSummary.ur,
        sec.plainSummary.roman_ur,
        ...sec.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [approvedSections, categoryFilter, jurisdictionFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <Badge variant="verified">
          <Scale className="w-3.5 h-3.5" />
          Human-Verified Legal Knowledge Base • Effective-Date Filtered
        </Badge>
        <h1 className="text-2xl sm:text-4xl font-bold text-[#123C32]">
          {language === "ur"
            ? "تصدیق شدہ قوانین اور دفعات کی تلاش"
            : "Verified Pakistani Law & Section Search"}
        </h1>
        <p className="text-sm sm:text-base text-[#4C5850] max-w-3xl">
          {language === "ur"
            ? "ہر قانونی ریکارڈ سرکاری ماخذ، نفاذ کی تاریخ، دائرہ اختیار (وفاقی بمقابلہ پنجاب) اور انسانی تصدیق کی تاریخ کے ساتھ محفوظ ہے۔"
            : "Every statutory record distinguishes Federal vs. Punjab jurisdiction and includes official portal links, effective dates, amendment notes, and plain-language summaries."}
        </p>
      </div>

      {/* Search & Jurisdiction Filters */}
      <div className="rounded-2xl bg-white border border-[#202923]/12 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 flex items-center gap-2.5 rounded-xl bg-[#F8F7F2] border border-[#202923]/15 px-3.5 py-2.5">
          <Search className="w-4 h-4 text-[#1B5545] shrink-0" />
          <label htmlFor="law-search-input" className="sr-only">
            Search laws, sections, or keywords
          </label>
          <input
            id="law-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === "ur"
                ? "قانون، دفعہ (مثلاً 22-A، کرایہ، کنزیومر، پیکا) تلاش کریں..."
                : "Search Act, Article, Section (e.g. 22-A, 154, Rent, Consumer, PECA)..."
            }
            className="w-full bg-transparent text-sm text-[#202923] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="law-jur-filter" className="sr-only">
            Filter by Jurisdiction
          </label>
          <select
            id="law-jur-filter"
            value={jurisdictionFilter}
            onChange={(e) =>
              setJurisdictionFilter(e.target.value as "ALL" | "PK-FED" | "PK-PB")
            }
            className="w-full h-11 rounded-xl bg-[#F8F7F2] border border-[#202923]/15 px-3 text-xs font-semibold text-[#202923]"
          >
            <option value="ALL">All Jurisdictions (Federal + Punjab)</option>
            <option value="PK-FED">Federal Law Only (PK-FED)</option>
            <option value="PK-PB">Punjab Provincial Law Only (PK-PB)</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="law-cat-filter" className="sr-only">
            Filter by Category
          </label>
          <select
            id="law-cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full h-11 rounded-xl bg-[#F8F7F2] border border-[#202923]/15 px-3 text-xs font-semibold text-[#202923]"
          >
            <option value="all">All Rights Categories</option>
            {RIGHTS_CATEGORIES.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.title[language]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#202923]/10 p-10 text-center space-y-3">
          <p className="font-semibold text-[#123C32]">
            No approved statutory section matched &ldquo;{query}&rdquo;.
          </p>
          <p className="text-xs text-[#4C5850]">
            HAQ Pakistan AI never fabricates unverified statutes. Try broader terms or ask Haq AI for constitutional & referral options.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((sec) => (
            <article
              key={sec.id}
              className="rounded-2xl bg-white border border-[#202923]/12 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      sec.jurisdictionCode === "PK-FED" ? "federal" : "punjab"
                    }
                  >
                    {sec.jurisdictionCode === "PK-FED"
                      ? "Federal Statute (PK-FED)"
                      : "Punjab Provincial Statute (PK-PB)"}
                  </Badge>
                  <Badge variant="verified">
                    <CheckCircle2 className="w-3 h-3" />
                    Approved • Verified{" "}
                    <bdi>{sec.lastVerifiedAt.slice(0, 10)}</bdi>
                  </Badge>
                  <span className="text-xs text-[#4C5850] tabular-nums">
                    Effective: <bdi>{sec.effectiveDate}</bdi>
                  </span>
                </div>

                <a
                  href={sec.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#123C32] hover:underline inline-flex items-center gap-1"
                >
                  <span>Official Statutory Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#123C32]">
                  {language === "ur" ? sec.lawTitleUr : sec.lawTitleEn} —{" "}
                  <span className="text-[#1B5545]">
                    <bdi>{sec.sectionNumber}</bdi>
                  </span>
                </h2>
                <p className="text-sm font-medium text-[#4C5850] mt-0.5">
                  {language === "ur" ? sec.headingUr : sec.headingEn}
                </p>
              </div>

              {/* Plain-Language Summary */}
              <div className="rounded-xl bg-[#F8F7F2] border border-[#1B5545]/20 p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B5545]">
                  {language === "ur"
                    ? "عام فہم خلاصہ"
                    : "Everyday Plain-Language Explanation"}
                </span>
                <p className="text-sm text-[#202923] leading-relaxed">
                  {sec.plainSummary[language]}
                </p>
              </div>

              {/* Statutory Excerpt (LTR preserved) */}
              <details className="rounded-xl border border-[#202923]/10 px-4 py-3 text-xs">
                <summary className="font-semibold text-[#123C32] cursor-pointer">
                  View Statutory Text Excerpt & Amendment Metadata
                </summary>
                <div dir="ltr" className="mt-3 space-y-2 text-[#4C5850] leading-relaxed">
                  <p className="italic">&ldquo;{sec.verbatimExcerptEn}&rdquo;</p>
                  <p>
                    <strong>Amendment & Scope Notes:</strong>{" "}
                    {sec.amendmentHistory}
                  </p>
                  <p>
                    <strong>Reviewed By:</strong> {sec.reviewerName}
                  </p>
                </div>
              </details>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <Link
                  href={`/ask?q=${encodeURIComponent(`${sec.shortTitle} ${sec.sectionNumber}`)}`}
                  className="font-semibold text-[#123C32] hover:underline"
                >
                  Ask Haq AI how this applies to my situation →
                </Link>
                <Link
                  href={`/feedback?target=law_section&id=${encodeURIComponent(sec.id)}`}
                  className="text-[#4C5850] hover:text-[#123C32] inline-flex items-center gap-1"
                >
                  <Flag className="w-3 h-3" />
                  <span>Report amendment / error</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LawsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10">Loading...</div>}>
      <VerifiedLawsContent />
    </Suspense>
  );
}
