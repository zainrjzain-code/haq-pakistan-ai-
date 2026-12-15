"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileSignature,
  PhoneCall,
  Scale,
  Search,
  Shield,
  ShieldAlert,
} from "lucide-react";
import {
  OFFICIAL_LEGAL_SOURCES,
  RIGHTS_CATEGORIES,
  SITUATION_GUIDES,
} from "@/data/verified-legal-kb";
import { Badge, Button } from "@/components/ui/primitives";
import { SpotlightCard } from "@/components/visual/spotlight-card";
import { useLanguage } from "@/lib/i18n/language-context";

const PIPELINE_STAGES = [
  { step: "01", en: "Problem", ur: "مسئلہ", roman_ur: "Masla" },
  { step: "02", en: "Clarification", ur: "وضاحت", roman_ur: "Wazahat" },
  { step: "03", en: "Verified Law", ur: "تصدیق شدہ قانون", roman_ur: "Verified Qanoon" },
  { step: "04", en: "Your Rights", ur: "آپ کے حقوق", roman_ur: "Aap ke Huqooq" },
  { step: "05", en: "Action Plan", ur: "عملی لائحہ عمل", roman_ur: "Action Plan" },
  { step: "06", en: "Authority", ur: "متعلقہ ادارہ", roman_ur: "Mutaliqa Idara" },
  { step: "07", en: "Complaint", ur: "تحریری درخواست", roman_ur: "Shikayat" },
  { step: "08", en: "Escalation", ur: "اپیل / اعلیٰ فورم", roman_ur: "Escalation" },
];

export default function HomePage() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [heroQuery, setHeroQuery] = useState("");

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    if (!trimmed) {
      router.push("/ask");
      return;
    }
    router.push(`/ask?q=${encodeURIComponent(trimmed)}`);
  };

  const quickPrompts =
    language === "ur"
      ? [
          "لاہور میں تھانہ ایف آئی آر درج نہیں کر رہا",
          "مکان مالک بغیر نوٹس گھر خالی کروا رہا ہے",
          "لیسکو بجلی کا غلط بل آیا ہے",
          "دفتر میں ہراسانی کی شکایت کہاں کروں؟",
        ]
      : language === "roman_ur"
        ? [
            "Lahore mein thana FIR darj nahi kar raha",
            "Makan malik baghair notice nikal raha hai",
            "LESCO bijli ka ghalat bill aaya hai",
            "Company pichlay 2 maheenay ki tankhwah nahi de rahi",
          ]
        : [
            "Police station in Lahore refuses to register my FIR",
            "Landlord threatening forced eviction without Rent Tribunal notice",
            "Inflated LESCO electricity detection bill — how to complain free?",
            "Employer withholding 2 months of earned salary in Punjab",
          ];

  return (
    <div>
      {/* Editorial Civic-Tech Hero Section */}
      <section className="relative overflow-hidden bg-[#123C32] text-[#F8F7F2] border-b border-[#C9A96E]/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(201, 169, 110, 0.28), transparent 45%), radial-gradient(circle at 85% 75%, rgba(27, 85, 69, 0.7), transparent 50%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#1B5545] border border-[#C9A96E]/40 px-3.5 py-1 text-xs font-medium text-[#C9A96E]">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              {t.heroBadge}
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.16]">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#F8F7F2]/85 max-w-3xl leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Immediate Interactive Problem Intake */}
            <form
              onSubmit={handleHeroSubmit}
              className="bg-white rounded-2xl p-2 sm:p-2.5 shadow-xl border border-[#C9A96E]/30 max-w-3xl"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="hero-situation-input" className="sr-only">
                  {t.heroInputPlaceholder}
                </label>
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                  <Search
                    className="w-5 h-5 text-[#1B5545] shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-situation-input"
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder={t.heroInputPlaceholder}
                    className="w-full bg-transparent text-[#202923] placeholder:text-[#4C5850] text-sm sm:text-base focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" className="shrink-0">
                  <span>{t.heroCtaAsk}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </div>
            </form>

            {/* Real Everyday Citizen Scenario Starters */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {quickPrompts.map((prompt) => (
                <Link
                  key={prompt}
                  href={`/ask?q=${encodeURIComponent(prompt)}`}
                  className="text-xs px-3 py-1.5 rounded-full bg-[#1B5545]/80 hover:bg-[#1B5545] text-[#F8F7F2] border border-[#F8F7F2]/15 transition-colors"
                >
                  {prompt}
                </Link>
              ))}
            </div>
          </motion.div>

          {/* 8-Stage Citizen Resolution Pipeline Rail */}
          <div className="mt-12 pt-8 border-t border-[#F8F7F2]/12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A96E] mb-4">
              {language === "ur"
                ? "حق اے آئی کا 8 مرحلہ جاتی قانونی طریقہ کار"
                : "The 8-Stage Haq Citizen Resolution Architecture"}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {PIPELINE_STAGES.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl bg-[#1B5545]/55 border border-[#F8F7F2]/12 px-3 py-2.5"
                >
                  <span className="text-[11px] font-bold text-[#C9A96E] tabular-nums block">
                    {item.step}
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {item[language]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Citizen Rights Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 haq-editorial-grid">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <Badge variant="verified">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {language === "ur"
                ? "انسانی تصدیق شدہ قانونی شعبے"
                : "Human-Verified Statutory Domains"}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#123C32] mt-2">
              {language === "ur"
                ? "شہری حقوق کے بنیادی شعبے"
                : language === "roman_ur"
                  ? "Shehri Huqooq ke Bunyadi Shobay"
                  : "Citizen Rights & Everyday Legal Protection"}
            </h2>
          </div>
          <Link
            href="/rights"
            className="text-sm font-semibold text-[#123C32] hover:text-[#1B5545] inline-flex items-center gap-1.5"
          >
            <span>{t.heroCtaBrowse}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {RIGHTS_CATEGORIES.map((cat) => (
            <SpotlightCard key={cat.id} className="p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-[#123C32]/8 text-[#123C32] flex items-center justify-center">
                    <Scale className="w-5 h-5" />
                  </span>
                  {cat.isEmergency && (
                    <Badge variant="emergency">Priority Protection</Badge>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#123C32]">
                  {cat.title[language]}
                </h3>
                <p className="text-sm text-[#4C5850] leading-relaxed">
                  {cat.description[language]}
                </p>
              </div>
              <div className="pt-5 mt-5 border-t border-[#202923]/8 flex items-center justify-between gap-2">
                <Link
                  href={`/rights?category=${encodeURIComponent(cat.slug)}`}
                  className="text-xs font-semibold text-[#123C32] hover:underline inline-flex items-center gap-1"
                >
                  <span>
                    {language === "ur" ? "مکمل رہنمائی دیکھیں" : "View Situation Guide"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
                <Link
                  href={`/laws?category=${encodeURIComponent(cat.slug)}`}
                  className="text-xs font-medium text-[#1B5545] hover:underline"
                >
                  {language === "ur" ? "متعلقہ قوانین" : "Verified Laws"}
                </Link>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Practical Legal Action Workbench Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-3xl bg-white border border-[#202923]/12 p-6 sm:p-10 shadow-sm">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#123C32]">
              {language === "ur"
                ? "صرف معلومات نہیں — عملی قانونی اوزار"
                : "From Legal Clarity to Formal Written Action"}
            </h2>
            <p className="text-sm sm:text-base text-[#4C5850] mt-2">
              {language === "ur"
                ? "بغیر وکیل کی پیچیدہ اصطلاحات کے، اپنے حقائق کی بنیاد پر باضابطہ اردو یا انگریزی درخواست تیار کریں، دستاویزات کی جانچ کریں اور متعلقہ سرکاری ادارہ تلاش کریں۔"
                : "Every tool runs on verified statutory procedures, strict PII privacy redaction, and zero filing-fee public ombudsman pathways wherever available."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/complaints"
              className="group rounded-2xl bg-[#F8F7F2] p-5 border border-[#202923]/10 hover:border-[#123C32]/40 transition-all"
            >
              <FileSignature className="w-6 h-6 text-[#123C32] mb-3" />
              <h3 className="font-bold text-[#123C32] group-hover:underline">
                {language === "ur" ? "اردو / انگریزی درخواست نویس" : "Complaint & Notice Builder"}
              </h3>
              <p className="text-xs text-[#4C5850] mt-1.5">
                {language === "ur"
                  ? "تھانہ، محتسب، کنزیومر کورٹ اور لیبر آفس کے لیے قابلِ تدوین اور پرنٹ ایبل درخواستیں۔"
                  : "Generate, edit, print & save formal Urdu and English complaints without invented facts."}
              </p>
            </Link>

            <Link
              href="/analyzer"
              className="group rounded-2xl bg-[#F8F7F2] p-5 border border-[#202923]/10 hover:border-[#123C32]/40 transition-all"
            >
              <FileCheck2 className="w-6 h-6 text-[#123C32] mb-3" />
              <h3 className="font-bold text-[#123C32] group-hover:underline">
                {language === "ur" ? "محفوظ دستاویز تجزیہ کار" : "Private Document Analyzer"}
              </h3>
              <p className="text-xs text-[#4C5850] mt-1.5">
                {language === "ur"
                  ? "کرایہ نامہ، نوٹس یا بل اپ لوڈ کریں — شناختی کارڈ اور فون نمبر خودکار طور پر ماسک کیے جاتے ہیں۔"
                  : "Inspect notices, contracts & bills with automatic CNIC/phone PII scrubbing and signed private URLs."}
              </p>
            </Link>

            <Link
              href="/authorities"
              className="group rounded-2xl bg-[#F8F7F2] p-5 border border-[#202923]/10 hover:border-[#123C32]/40 transition-all"
            >
              <Building2 className="w-6 h-6 text-[#123C32] mb-3" />
              <h3 className="font-bold text-[#123C32] group-hover:underline">
                {language === "ur" ? "سرکاری ادارے و ہیلپ لائنز" : "Authority & Helpline Finder"}
              </h3>
              <p className="text-xs text-[#4C5850] mt-1.5">
                {language === "ur"
                  ? "صوبائی محتسب 1050، وفاقی محتسب 1055، آئی جی 1787 اور کنزیومر کورٹس کی تصدیق شدہ ڈائریکٹری۔"
                  : "Distinguish Provincial (1050) vs Federal (1055) forums, Consumer Courts, Rent Tribunals & Police 1787."}
              </p>
            </Link>

            <Link
              href="/emergency"
              className="group rounded-2xl bg-[#FEF6F6] p-5 border border-[#9E2A2B]/25 hover:border-[#9E2A2B] transition-all"
            >
              <ShieldAlert className="w-6 h-6 text-[#9E2A2B] mb-3" />
              <h3 className="font-bold text-[#9E2A2B] group-hover:underline">
                {language === "ur" ? "فوری ہنگامی مدد" : "Emergency Help & Safety"}
              </h3>
              <p className="text-xs text-[#202923]/80 mt-1.5">
                {language === "ur"
                  ? "پولیس 15، ریسکیو 1122، ویمن ہیلپ لائن 1043، چائلڈ پروٹیکشن 1121 اور انسانی حقوق 1099۔"
                  : "Direct one-tap access to Police 15, Rescue 1122, Women 1043, Child Protection 1121 & MoHR 1099."}
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Common Real-Life Situations Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[#123C32]">
            {language === "ur"
              ? "روزمرہ مسائل کے فوری قانونی حل"
              : "Situation-Based Action Playbooks"}
          </h2>
          <Link href="/rights" className="text-xs font-semibold text-[#1B5545] hover:underline">
            {language === "ur" ? "تمام گائیڈز دیکھیں" : "See all playbooks"}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SITUATION_GUIDES.map((guide) => (
            <div
              key={guide.id}
              className="rounded-2xl bg-white border border-[#202923]/10 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <Badge
                    variant={
                      guide.jurisdictionCode === "PK-FED" ? "federal" : "punjab"
                    }
                  >
                    {guide.jurisdictionCode === "PK-FED"
                      ? "Federal Law (Nationwide)"
                      : "Punjab Provincial Law"}
                  </Badge>
                </div>
                <h3 className="font-bold text-[#123C32] text-base">
                  {guide.title[language]}
                </h3>
                <p className="text-xs text-[#4C5850] mt-2 leading-relaxed">
                  {guide.whenApplies[language]}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#202923]/8 flex items-center justify-between">
                <Link
                  href={`/rights#${guide.slug}`}
                  className="text-xs font-semibold text-[#123C32] hover:underline inline-flex items-center gap-1"
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  <span>{language === "ur" ? "مکمل مراحل" : "Action Checklist"}</span>
                </Link>
                <Link
                  href={`/complaints?template=${guide.recommendedTemplateType}`}
                  className="text-xs font-medium text-[#1B5545] hover:underline"
                >
                  {language === "ur" ? "درخواست بنائیں" : "Draft Application"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Official Pakistani Legal Sources Transparency Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-2xl bg-[#123C32] text-[#F8F7F2] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#F8F7F2]/15">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C9A96E]">
                Zero Fabricated Citations • Human-Approved Legal Workflow
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                {language === "ur"
                  ? "سرکاری پاکستانی قانونی ذرائع جن سے ریکارڈ تصدیق کیا جاتا ہے"
                  : "Official Pakistani Statutory Portals Grounding Haq AI"}
              </h2>
            </div>
            <Link
              href="/laws"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9A96E] text-[#123C32] text-xs font-bold shrink-0"
            >
              <span>{language === "ur" ? "قانون اور دفعہ تلاش کریں" : "Search Verified Laws"}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-6">
            {OFFICIAL_LEGAL_SOURCES.map((src) => (
              <a
                key={src.id}
                href={src.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#1B5545]/60 hover:bg-[#1B5545] border border-[#F8F7F2]/12 p-4 transition-colors flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-semibold text-[#C9A96E]">
                    {src.jurisdictionCode === "PK-FED" ? "Federal" : "Punjab"} •{" "}
                    <bdi>{src.domain}</bdi>
                  </span>
                  <p className="text-sm font-semibold text-white mt-1">
                    {language === "ur" ? src.nameUr : src.nameEn}
                  </p>
                </div>
                <span className="text-[11px] text-[#F8F7F2]/75 mt-3 inline-flex items-center gap-1">
                  <span>Official Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ))}
            <Link
              href="/emergency"
              className="rounded-xl bg-[#9E2A2B] hover:bg-[#872223] border border-white/15 p-4 transition-colors flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-semibold text-white/90">
                  24/7 Crisis Helplines
                </span>
                <p className="text-sm font-bold text-white mt-1">
                  <bdi>15 • 1122 • 1043 • 1099 • 1121</bdi>
                </p>
              </div>
              <span className="text-[11px] text-white/90 mt-3 inline-flex items-center gap-1">
                <PhoneCall className="w-3 h-3" />
                <span>Open Emergency Help</span>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
