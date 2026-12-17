"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSignature,
  MessageSquareText,
} from "lucide-react";
import {
  getApprovedLawSections,
  RIGHTS_CATEGORIES,
  SITUATION_GUIDES,
} from "@/data/verified-legal-kb";
import { Badge } from "@/components/ui/primitives";
import { useLanguage } from "@/lib/i18n/language-context";

function RightsLibraryContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "all";
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const { language } = useLanguage();

  const approvedSections = getApprovedLawSections();
  const filteredGuides =
    selectedCat === "all"
      ? SITUATION_GUIDES
      : SITUATION_GUIDES.filter((g) => g.categorySlug === selectedCat);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Editorial Header with Documentary Community Library Photograph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-8 border-b border-[#1E2420]/12">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4D40]">
            Know Your Rights Educational Library
          </p>
          <h1 className="font-editorial text-2xl sm:text-4xl font-semibold text-[#14362D]">
            {language === "ur"
              ? "اپنے قانونی حقوق جانیں — عملی صورتِ حال کے مطابق رہنمائی"
              : language === "roman_ur"
                ? "Apnay Qanooni Huqooq Janain — Amali Rehnumai"
                : "Citizen Rights & Situation-Based Playbooks"}
          </h1>
          <p className="text-sm sm:text-base text-[#525B54] max-w-2xl leading-relaxed">
            {language === "ur"
              ? "سادہ زبان میں جانیں کہ کسی مسئلے میں آپ کا قانونی حق کیا ہے، فوری کیا کرنا چاہیے اور کن غلطیوں سے بچنا چاہیے۔"
              : "Plain-language guides covering everyday disputes and fundamental citizen rights across Punjab and Federal law."}
          </p>
        </div>

        <div className="lg:col-span-5">
          <figure className="overflow-hidden rounded-md border border-[#1E2420]/15 bg-[#F1EFE8]">
            <img
              src="/images/community-rights.jpg"
              alt="Neighborhood public reading room and community library in Pakistan"
              className="w-full aspect-[16/10] object-cover"
            />
          </figure>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
            selectedCat === "all"
              ? "bg-[#14362D] text-white"
              : "bg-white border border-[#1E2420]/15 text-[#1E2420] hover:border-[#14362D]"
          }`}
        >
          {language === "ur" ? "تمام شعبے" : "All Categories"}
        </button>
        {RIGHTS_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.slug)}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
              selectedCat === cat.slug
                ? "bg-[#14362D] text-white"
                : "bg-white border border-[#1E2420]/15 text-[#1E2420] hover:border-[#14362D]"
            }`}
          >
            {cat.title[language]}
          </button>
        ))}
      </div>

      {/* Editorial Situation Playbooks */}
      {filteredGuides.length === 0 ? (
        <div className="rounded-md bg-white border border-[#1E2420]/12 p-8 text-center space-y-3">
          <p className="text-sm text-[#525B54]">
            No standalone playbook filtered here yet—explore verified statutes or seek guided help directly.
          </p>
          <Link
            href="/ask"
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#14362D] text-white text-xs font-semibold"
          >
            <span>Seek Guided Help</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredGuides.map((guide) => {
            const linkedLaws = approvedSections.filter((s) =>
              guide.sectionIds.includes(s.id)
            );
            return (
              <article
                key={guide.id}
                id={guide.slug}
                className="rounded-md bg-white border border-[#1E2420]/15 p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#1E2420]/12">
                  <div className="space-y-2 max-w-2xl">
                    <Badge
                      variant={
                        guide.jurisdictionCode === "PK-FED" ? "federal" : "punjab"
                      }
                    >
                      {guide.jurisdictionCode === "PK-FED"
                        ? "Federal Law (Applies Nationwide)"
                        : "Punjab Provincial Statute (Punjab Only)"}
                    </Badge>
                    <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#14362D]">
                      {guide.title[language]}
                    </h2>
                    <p className="text-sm text-[#525B54] leading-relaxed">
                      {guide.whenApplies[language]}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Link
                      href={`/ask?q=${encodeURIComponent(guide.title[language])}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded bg-[#FAF8F3] border border-[#1E2420]/20 text-xs font-semibold text-[#14362D] hover:border-[#14362D]"
                    >
                      <MessageSquareText className="w-3.5 h-3.5" />
                      <span>{language === "ur" ? "سوال پوچھیں" : "Guided Help"}</span>
                    </Link>
                    <Link
                      href={`/complaints?template=${guide.recommendedTemplateType}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded bg-[#14362D] text-white text-xs font-semibold hover:bg-[#1D4D40]"
                    >
                      <FileSignature className="w-3.5 h-3.5" />
                      <span>
                        {language === "ur" ? "درخواست بنائیں" : "Draft Complaint"}
                      </span>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded bg-[#FAF8F3] p-5 space-y-3 border border-[#1D4D40]/20">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#14362D] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1D4D40]" />
                      <span>
                        {language === "ur"
                          ? "فوری عملی اقدامات"
                          : "Step-by-Step Actions"}
                      </span>
                    </h3>
                    <ol className="space-y-2.5 text-sm text-[#1E2420]">
                      {guide.immediateDoList.map((item, idx) => (
                        <li key={item.en} className="flex items-start gap-2.5">
                          <span className="font-bold text-[#14362D] tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, "0")}.
                          </span>
                          <span>{item[language]}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded bg-[#FEF7EC] p-5 space-y-3 border border-[#8F5310]/20">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F5310] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span>
                        {language === "ur"
                          ? "ان غلطیوں سے بچیں"
                          : "Mistakes to Avoid"}
                      </span>
                    </h3>
                    <ul className="space-y-2.5 text-sm text-[#1E2420]">
                      {guide.avoidList.map((item) => (
                        <li key={item.en} className="flex items-start gap-2">
                          <span className="text-[#8F5310] font-bold">•</span>
                          <span>{item[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {linkedLaws.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#525B54] mb-2">
                      Backing Verified Statutes
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {linkedLaws.map((law) => (
                        <Link
                          key={law.id}
                          href={`/laws?q=${encodeURIComponent(law.sectionNumber)}`}
                          className="text-xs px-3 py-1 rounded bg-[#FAF8F3] border border-[#B08D57]/50 text-[#14362D] font-medium hover:bg-[#F1EFE8]"
                        >
                          {language === "ur" ? law.lawTitleUr : law.shortTitle} —{" "}
                          <bdi>{law.sectionNumber}</bdi>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function RightsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10">Loading...</div>}>
      <RightsLibraryContent />
    </Suspense>
  );
}
