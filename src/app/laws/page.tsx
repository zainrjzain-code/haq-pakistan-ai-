"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ExternalLink, Flag, Search } from "lucide-react";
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
      <div className="space-y-2 pb-6 border-b border-[#1E2420]/12">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4D40]">
          Verified Legal Knowledge Base • Effective-Date Filtered
        </p>
        <h1 className="font-editorial text-2xl sm:text-4xl font-semibold text-[#14362D]">
          {language === "ur"
            ? "تصدیق شدہ قوانین اور دفعات کی تلاش"
            : "Verified Pakistani Law & Section Search"}
        </h1>
        <p className="text-sm sm:text-base text-[#525B54] max-w-3xl">
          {language === "ur"
            ? "ہر قانونی ریکارڈ سرکاری ماخذ، نفاذ کی تاریخ، دائرہ اختیار اور انسانی تصدیق کی تاریخ کے ساتھ محفوظ ہے۔"
            : "Distinguishes Federal vs. Punjab jurisdiction with official source URLs, effective dates, and plain-language summaries."}
        </p>
      </div>

      {/* Search & Jurisdiction Filters */}
      <div className="rounded-md bg-white border border-[#1E2420]/15 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 flex items-center gap-2.5 rounded bg-[#FAF8F3] border border-[#1E2420]/18 px-3 py-2">
          <Search className="w-4 h-4 text-[#525B54] shrink-0" />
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
            className="w-full bg-transparent text-sm text-[#1E2420] focus:outline-none"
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
            className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/18 px-3 text-xs font-semibold text-[#1E2420]"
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
            className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/18 px-3 text-xs font-semibold text-[#1E2420]"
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

      {/* Results Ledger */}
      {filtered.length === 0 ? (
        <div className="rounded-md bg-white border border-[#1E2420]/12 p-10 text-center space-y-2">
          <p className="font-semibold text-[#14362D]">
            No approved statutory section matched &ldquo;{query}&rdquo;.
          </p>
          <p className="text-xs text-[#525B54]">
            HAQ Pakistan never fabricates unverified statutes. Try broader terms or seek guided referral.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((sec) => (
            <article
              key={sec.id}
              className="rounded-md bg-white border border-[#1E2420]/15 p-6 space-y-4"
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
                    Approved • <bdi>{sec.lastVerifiedAt.slice(0, 10)}</bdi>
                  </Badge>
                  <span className="text-xs text-[#525B54] tabular-nums">
                    Effective: <bdi>{sec.effectiveDate}</bdi>
                  </span>
                </div>

                <a
                  href={sec.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#14362D] hover:underline inline-flex items-center gap-1"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div>
                <h2 className="font-editorial text-lg sm:text-xl font-semibold text-[#14362D]">
                  {language === "ur" ? sec.lawTitleUr : sec.lawTitleEn} —{" "}
                  <span className="text-[#1D4D40]">
                    <bdi>{sec.sectionNumber}</bdi>
                  </span>
                </h2>
                <p className="text-sm font-medium text-[#525B54] mt-0.5">
                  {language === "ur" ? sec.headingUr : sec.headingEn}
                </p>
              </div>

              <div className="rounded bg-[#FAF8F3] border border-[#1D4D40]/20 p-4 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4D40]">
                  {language === "ur" ? "سادہ خلاصہ" : "Plain-Language Summary"}
                </span>
                <p className="text-sm text-[#1E2420] leading-relaxed max-w-3xl">
                  {sec.plainSummary[language]}
                </p>
              </div>

              <details className="rounded border border-[#1E2420]/12 px-4 py-2.5 text-xs">
                <summary className="font-semibold text-[#14362D] cursor-pointer">
                  View Statutory Text Excerpt & Amendment Notes
                </summary>
                <div dir="ltr" className="mt-3 space-y-2 text-[#525B54] leading-relaxed">
                  <p className="italic">&ldquo;{sec.verbatimExcerptEn}&rdquo;</p>
                  <p>
                    <strong>Amendment & Scope:</strong> {sec.amendmentHistory}
                  </p>
                  <p>
                    <strong>Verified By:</strong> {sec.reviewerName}
                  </p>
                </div>
              </details>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <Link
                  href={`/ask?q=${encodeURIComponent(`${sec.shortTitle} ${sec.sectionNumber}`)}`}
                  className="font-semibold text-[#14362D] hover:underline"
                >
                  Ask how this applies to my situation →
                </Link>
                <Link
                  href={`/feedback?target=law_section&id=${encodeURIComponent(sec.id)}`}
                  className="text-[#525B54] hover:text-[#14362D] inline-flex items-center gap-1"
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
