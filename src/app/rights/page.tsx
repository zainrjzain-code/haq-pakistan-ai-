"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <Badge variant="verified">
          <BookOpen className="w-3.5 h-3.5" />
          Know Your Rights Educational Library & Situation Guides
        </Badge>
        <h1 className="text-2xl sm:text-4xl font-bold text-[#123C32]">
          {language === "ur"
            ? "اپنے قانونی حقوق جانیں — عملی صورتِ حال کے مطابق رہنمائی"
            : language === "roman_ur"
              ? "Apnay Qanooni Huqooq Janain — Amali Rehnumai"
              : "Know Your Rights & Situation-Based Legal Playbooks"}
        </h1>
        <p className="text-sm sm:text-base text-[#4C5850] max-w-3xl">
          {language === "ur"
            ? "مشکل قانونی الفاظ کے بغیر جانیں کہ کسی مسئلے میں آپ کا قانونی حق کیا ہے، فوری کیا کرنا چاہیے، کن غلطیوں سے بچنا چاہیے اور کس ادارے میں شکایت کرنی چاہیے۔"
            : "Plain-language guides covering everyday disputes and fundamental citizen rights across Punjab and Federal law—with checklists of what to do immediately and what mistakes to avoid."}
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            selectedCat === "all"
              ? "bg-[#123C32] text-white"
              : "bg-white border border-[#202923]/15 text-[#202923] hover:bg-[#EFECE4]"
          }`}
        >
          {language === "ur" ? "تمام شعبے" : "All Categories"}
        </button>
        {RIGHTS_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.slug)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              selectedCat === cat.slug
                ? "bg-[#123C32] text-white"
                : "bg-white border border-[#202923]/15 text-[#202923] hover:bg-[#EFECE4]"
            }`}
          >
            {cat.title[language]}
          </button>
        ))}
      </div>

      {/* Situation Playbooks */}
      {filteredGuides.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#202923]/10 p-8 text-center space-y-3">
          <p className="text-sm text-[#4C5850]">
            No standalone playbook filtered here yet—explore verified statutes or ask Haq AI directly.
          </p>
          <Link
            href="/ask"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#123C32] text-white text-xs font-semibold"
          >
            <span>Ask Haq AI</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredGuides.map((guide) => {
            const linkedLaws = approvedSections.filter((s) =>
              guide.sectionIds.includes(s.id)
            );
            return (
              <article
                key={guide.id}
                id={guide.slug}
                className="rounded-2xl bg-white border border-[#202923]/12 p-6 sm:p-8 space-y-6 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#202923]/10">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          guide.jurisdictionCode === "PK-FED"
                            ? "federal"
                            : "punjab"
                        }
                      >
                        {guide.jurisdictionCode === "PK-FED"
                          ? "Federal Law (Applies Nationwide)"
                          : "Punjab Provincial Statute (Punjab Only)"}
                      </Badge>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#123C32]">
                      {guide.title[language]}
                    </h2>
                    <p className="text-sm text-[#4C5850]">
                      {guide.whenApplies[language]}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Link
                      href={`/ask?q=${encodeURIComponent(guide.title[language])}`}
                      className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#F8F7F2] border border-[#202923]/15 text-xs font-semibold text-[#123C32] hover:border-[#123C32]"
                    >
                      <MessageSquareText className="w-3.5 h-3.5" />
                      <span>{language === "ur" ? "سوال پوچھیں" : "Ask Haq AI"}</span>
                    </Link>
                    <Link
                      href={`/complaints?template=${guide.recommendedTemplateType}`}
                      className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#123C32] text-white text-xs font-semibold hover:bg-[#1B5545]"
                    >
                      <FileSignature className="w-3.5 h-3.5" />
                      <span>
                        {language === "ur" ? "درخواست بنائیں" : "Draft Complaint"}
                      </span>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Immediate Do List */}
                  <div className="rounded-xl bg-[#F8F7F2] p-5 space-y-3 border border-[#1B5545]/20">
                    <h3 className="text-sm font-bold text-[#123C32] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1B5545]" />
                      <span>
                        {language === "ur"
                          ? "فوری عملی اقدامات (کیا کریں)"
                          : "What To Do Step-by-Step"}
                      </span>
                    </h3>
                    <ol className="space-y-2.5 text-sm text-[#202923]">
                      {guide.immediateDoList.map((item, idx) => (
                        <li key={item.en} className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-[#123C32] text-[#C9A96E] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {idx + 1}
                          </span>
                          <span>{item[language]}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Mistakes to Avoid */}
                  <div className="rounded-xl bg-[#FEF6EC] p-5 space-y-3 border border-[#9A5B13]/20">
                    <h3 className="text-sm font-bold text-[#9A5B13] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span>
                        {language === "ur"
                          ? "ان غلطیوں سے ہرگز بچیں"
                          : "Critical Mistakes to Avoid"}
                      </span>
                    </h3>
                    <ul className="space-y-2.5 text-sm text-[#202923]">
                      {guide.avoidList.map((item) => (
                        <li key={item.en} className="flex items-start gap-2">
                          <span className="text-[#9A5B13] font-bold">•</span>
                          <span>{item[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Linked Verified Laws */}
                {linkedLaws.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4C5850] mb-2.5">
                      Backing Verified Statutes
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {linkedLaws.map((law) => (
                        <Link
                          key={law.id}
                          href={`/laws?q=${encodeURIComponent(law.sectionNumber)}`}
                          className="text-xs px-3 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#C9A96E]/50 text-[#123C32] font-medium hover:bg-[#EFECE4]"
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
