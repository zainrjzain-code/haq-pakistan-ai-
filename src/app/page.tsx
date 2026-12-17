"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  ExternalLink,
  FileCheck2,
  FileText,
  PhoneCall,
  Search,
} from "lucide-react";
import {
  OFFICIAL_LEGAL_SOURCES,
  RIGHTS_CATEGORIES,
  SITUATION_GUIDES,
} from "@/data/verified-legal-kb";
import { Badge, Button } from "@/components/ui/primitives";
import { EditorialReveal } from "@/components/visual/editorial-reveal";
import { useLanguage } from "@/lib/i18n/language-context";

const JOURNEY_STEPS = [
  {
    num: "01",
    en: { title: "Clarify Facts", desc: "Confirm your city, jurisdiction, and written proof." },
    ur: { title: "حقائق کی وضاحت", desc: "اپنا ضلع، دائرہ اختیار اور دستیاب ثبوت واضح کریں۔" },
    roman_ur: { title: "Haqaiq ki Wazahat", desc: "Apna shehar aur saboot wazeh karain." },
  },
  {
    num: "02",
    en: { title: "Verified Law", desc: "Match human-approved Federal or Punjab statutes." },
    ur: { title: "تصدیق شدہ قانون", desc: "وفاقی یا پنجاب کے تصدیق شدہ قوانین سے رہنمائی۔" },
    roman_ur: { title: "Verified Qanoon", desc: "Wafaqi ya Punjab qawaneen se mutabiqat." },
  },
  {
    num: "03",
    en: { title: "Right Authority", desc: "Locate the exact court, ombudsman, or helpline." },
    ur: { title: "درست سرکاری ادارہ", desc: "متعلقہ عدالت، محتسب یا ہیلپ لائن کی نشاندہی۔" },
    roman_ur: { title: "Durust Idara", desc: "Mutaliqa adalat, mohtasib ya helpline." },
  },
  {
    num: "04",
    en: { title: "Formal Action", desc: "Draft an editable Urdu or English application." },
    ur: { title: "تحریری قانونی قدم", desc: "اردو یا انگریزی میں قابلِ تدوین درخواست تیار کریں۔" },
    roman_ur: { title: "Tehreeri Qadam", desc: "Urdu ya English mein darkhwast tayyar karain." },
  },
];

export default function HomePage() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [heroQuery, setHeroQuery] = useState("");

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    router.push(trimmed ? `/ask?q=${encodeURIComponent(trimmed)}` : "/ask");
  };

  return (
    <div>
      {/* 1. Editorial Split-Screen Hero */}
      <section className="border-b border-[#1E2420]/12 bg-[#FAF8F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4D40]">
                {t.heroBadge}
              </p>

              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14362D] leading-[1.15]">
                {t.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#525B54] max-w-xl leading-relaxed">
                {t.heroSubtitle}
              </p>

              {/* Guided Intake Form */}
              <form
                onSubmit={handleHeroSubmit}
                className="bg-white rounded-md p-2 border border-[#1E2420]/20 max-w-xl focus-within:border-[#14362D] transition-colors"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="hero-situation-input" className="sr-only">
                    {t.heroInputPlaceholder}
                  </label>
                  <div className="flex-1 flex items-center gap-2.5 px-2.5 py-1.5">
                    <Search
                      className="w-4 h-4 text-[#525B54] shrink-0"
                      aria-hidden="true"
                    />
                    <input
                      id="hero-situation-input"
                      type="text"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder={t.heroInputPlaceholder}
                      className="w-full bg-transparent text-[#1E2420] placeholder:text-[#525B54]/75 text-sm focus:outline-none"
                    />
                  </div>
                  <Button type="submit" variant="primary" size="md" className="shrink-0">
                    <span>{t.heroCtaAsk}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </Button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-5 pt-1 text-sm">
                <Link
                  href="/rights"
                  className="font-semibold text-[#14362D] underline underline-offset-4 decoration-[#B08D57] hover:text-[#1D4D40]"
                >
                  {t.heroCtaBrowse}
                </Link>
                <Link
                  href="/emergency"
                  className="font-semibold text-[#962626] hover:underline underline-offset-4"
                >
                  {t.emergencyCallNow} (<bdi>15 / 1122 / 1043</bdi>)
                </Link>
              </div>
            </motion.div>

            {/* Documentary Editorial Photograph */}
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <figure className="overflow-hidden rounded-md border border-[#1E2420]/15 bg-[#F1EFE8]">
                <img
                  src="/images/hero-civic-pakistan.jpg"
                  alt="Civic courthouse architecture in Punjab, Pakistan under warm daylight"
                  className="w-full aspect-[4/3] object-cover transition-transform duration-500 hover:scale-[1.015]"
                />
                <figcaption className="px-4 py-2.5 text-[11px] text-[#525B54] border-t border-[#1E2420]/10 bg-white">
                  {language === "ur"
                    ? "شہری حقوق اور قانونی آگاہی کا عوامی پلیٹ فارم — مرحلہ اول: پنجاب اور وفاقی قوانین"
                    : "Public-interest legal information grounded in Federal & Punjab statutory records."}
                </figcaption>
              </figure>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. How Haq Works — Ruled Editorial Index (No Generic 3-Card Grid) */}
      <section className="border-b border-[#1E2420]/12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <EditorialReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1E2420]/12">
              {JOURNEY_STEPS.map((item) => (
                <div key={item.num} className="py-4 sm:py-0 sm:px-6 first:ps-0 last:pe-0 space-y-1.5">
                  <span className="text-xs font-semibold text-[#B08D57] tabular-nums">
                    {item.num}
                  </span>
                  <h2 className="font-editorial text-lg font-semibold text-[#14362D]">
                    {item[language].title}
                  </h2>
                  <p className="text-sm text-[#525B54] leading-relaxed">
                    {item[language].desc}
                  </p>
                </div>
              ))}
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* 3. Citizen Rights Categories — Editorial Directory + Documentary Context */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <EditorialReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4D40]">
                {language === "ur" ? "شہری حقوق کے شعبے" : "Rights & Assistance Areas"}
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#14362D]">
                {language === "ur"
                  ? "روزمرہ مسائل اور بنیادی حقوق کی سادہ رہنمائی"
                  : "Practical guidance for everyday disputes and serious rights issues."}
              </h2>
              <p className="text-sm text-[#525B54] leading-relaxed max-w-md">
                {language === "ur"
                  ? "ہر شعبہ تصدیق شدہ قوانین، درست سرکاری ادارے اور عملی اقدامات کی فہرست کے ساتھ مرتب کیا گیا ہے۔"
                  : "Select an area to review your statutory protections, required documents, and competent government forum."}
              </p>

              <figure className="overflow-hidden rounded-md border border-[#1E2420]/15 bg-[#F1EFE8]">
                <img
                  src="/images/consultation-legal.jpg"
                  alt="Legal reference books and neat folders in a calm Pakistani legal aid desk"
                  className="w-full aspect-[4/3] object-cover"
                />
              </figure>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#1E2420]/12 border-t border-b border-[#1E2420]/12">
              {RIGHTS_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base font-semibold text-[#14362D]">
                        {cat.title[language]}
                      </h3>
                      {cat.isEmergency && (
                        <Badge variant="emergency">Priority</Badge>
                      )}
                    </div>
                    <p className="text-sm text-[#525B54]">
                      {cat.description[language]}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 text-xs font-semibold">
                    <Link
                      href={`/rights?category=${encodeURIComponent(cat.slug)}`}
                      className="text-[#14362D] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{language === "ur" ? "گائیڈ" : "Guide"}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </Link>
                    <Link
                      href={`/laws?category=${encodeURIComponent(cat.slug)}`}
                      className="text-[#525B54] hover:text-[#14362D]"
                    >
                      {language === "ur" ? "قوانین" : "Laws"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </EditorialReveal>
      </section>

      {/* 4. Practical Services & Situation Playbooks — Asymmetric Split */}
      <section className="border-t border-b border-[#1E2420]/12 bg-[#F1EFE8]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-12">
          <EditorialReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 order-2 lg:order-1">
                <figure className="overflow-hidden rounded-md border border-[#1E2420]/15 bg-white">
                  <img
                    src="/images/citizen-support.jpg"
                    alt="Quiet Pakistani public-service assistance desk with organized civic booklets"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </figure>
              </div>

              <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4D40]">
                  {language === "ur" ? "عملی عوامی سہولیات" : "Practical Citizen Tools"}
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#14362D]">
                  {language === "ur"
                    ? "درخواست تیار کریں، دستاویزات چیک کریں، اور درست فورم تلاش کریں"
                    : "Prepare formal complaints and verify your documents."}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Link
                    href="/complaints"
                    className="rounded-md bg-white border border-[#1E2420]/15 p-5 hover:border-[#14362D] transition-colors space-y-2"
                  >
                    <FileText className="w-5 h-5 text-[#14362D]" />
                    <h3 className="font-semibold text-[#14362D] text-sm">
                      {language === "ur" ? "اردو / انگریزی درخواست نویس" : "Complaint & Notice Builder"}
                    </h3>
                    <p className="text-xs text-[#525B54]">
                      {language === "ur"
                        ? "اپنے حقائق کی بنیاد پر قابلِ تدوین اور پرنٹ ایبل درخواست بنائیں۔"
                        : "Editable Urdu & English drafts separating your facts from statutory headers."}
                    </p>
                  </Link>

                  <Link
                    href="/analyzer"
                    className="rounded-md bg-white border border-[#1E2420]/15 p-5 hover:border-[#14362D] transition-colors space-y-2"
                  >
                    <FileCheck2 className="w-5 h-5 text-[#14362D]" />
                    <h3 className="font-semibold text-[#14362D] text-sm">
                      {language === "ur" ? "محفوظ دستاویز تجزیہ کار" : "Private Document Analyzer"}
                    </h3>
                    <p className="text-xs text-[#525B54]">
                      {language === "ur"
                        ? "نوٹس، معاہدے یا بل محفوظ طریقے سے چیک کریں۔"
                        : "Inspect notices and contracts with automatic CNIC & phone masking."}
                    </p>
                  </Link>
                </div>

                {/* Highlighted Situation Playbooks */}
                <div className="pt-2 space-y-2.5">
                  <p className="text-xs font-semibold text-[#525B54] uppercase tracking-wider">
                    {language === "ur" ? "عام صورتِ حال کے کتابچے" : "Common Situation Playbooks"}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SITUATION_GUIDES.slice(0, 4).map((guide) => (
                      <Link
                        key={guide.id}
                        href={`/rights#${guide.slug}`}
                        className="text-xs font-medium text-[#14362D] bg-white border border-[#1E2420]/12 rounded px-3.5 py-2.5 hover:border-[#14362D] flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{guide.title[language]}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* 5. Official Sources & Immediate Emergency Access */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 space-y-12">
        <EditorialReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-editorial text-2xl font-semibold text-[#14362D]">
                  {language === "ur"
                    ? "سرکاری قانونی ذرائع"
                    : "Verified Official Pakistani Sources"}
                </h2>
                <Link
                  href="/laws"
                  className="text-xs font-semibold text-[#14362D] hover:underline"
                >
                  {language === "ur" ? "تمام قوانین دیکھیں" : "Search Statutes →"}
                </Link>
              </div>
              <p className="text-sm text-[#525B54]">
                {language === "ur"
                  ? "تمام قانونی دفعات صرف انسانی تصدیق کے بعد شائع کی جاتی ہیں۔"
                  : "Every legal reference is reviewed against official Pakistani government codes before publication."}
              </p>

              <div className="divide-y divide-[#1E2420]/12 border-t border-b border-[#1E2420]/12 bg-white px-4 rounded-md border">
                {OFFICIAL_LEGAL_SOURCES.map((src) => (
                  <a
                    key={src.id}
                    href={src.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 flex items-center justify-between gap-3 text-sm hover:text-[#1D4D40]"
                  >
                    <span className="font-medium text-[#1E2420]">
                      {language === "ur" ? src.nameUr : src.nameEn}
                    </span>
                    <span className="text-xs text-[#525B54] inline-flex items-center gap-1 shrink-0">
                      <bdi>{src.domain}</bdi>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Direct Emergency Support Block */}
            <div className="lg:col-span-5 rounded-md bg-[#14362D] text-[#FAF8F3] p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#D6B882]">
                  {language === "ur" ? "فوری ہنگامی رابطے" : "24/7 Emergency Support"}
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-white">
                  {language === "ur"
                    ? "فوری خطرے میں مدد کے لیے کال کریں"
                    : "Need immediate protection or emergency help?"}
                </h2>
                <p className="text-sm text-[#FAF8F3]/80">
                  {language === "ur"
                    ? "جان، آزادی یا گھریلو تحفظ کے فوری خطرے کی صورت میں براہِ راست سرکاری ہیلپ لائن پر کال کریں۔"
                    : "Do not wait for written applications in an urgent safety crisis."}
                </p>
              </div>

              <div className="divide-y divide-[#FAF8F3]/15 border-t border-b border-[#FAF8F3]/15 text-sm">
                <div className="py-2.5 flex justify-between">
                  <span>Police Emergency</span>
                  <strong className="text-[#D6B882] tabular-nums"><bdi>15</bdi></strong>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>Rescue Ambulance & Fire</span>
                  <strong className="text-[#D6B882] tabular-nums"><bdi>1122</bdi></strong>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>Punjab Women Helpline</span>
                  <strong className="text-[#D6B882] tabular-nums"><bdi>1043</bdi></strong>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>Ministry of Human Rights</span>
                  <strong className="text-[#D6B882] tabular-nums"><bdi>1099</bdi></strong>
                </div>
              </div>

              <Link
                href="/emergency"
                className="inline-flex items-center justify-center gap-2 w-full h-10 rounded bg-[#962626] hover:bg-[#7d1f1f] text-white text-sm font-semibold transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{t.emergencyCallNow}</span>
              </Link>
            </div>
          </div>
        </EditorialReveal>
      </section>
    </div>
  );
}
