"use client";

import React from "react";
import { LogOut, PhoneCall, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useLanguage } from "@/lib/i18n/language-context";

const EMERGENCY_CONTACTS = [
  {
    number: "15",
    titleEn: "Police Emergency Response",
    titleUr: "پولیس ایمرجنسی ہیلپ لائن",
    scope: "Immediate crime, threat to life, unlawful forced entry, assault (24/7)",
  },
  {
    number: "1122",
    titleEn: "Rescue 1122 Ambulance & Fire",
    titleUr: "ریسکیو 1122 ایمبولینس اور فائر سروس",
    scope: "Medical trauma, injury, fire, and road/building emergencies across Punjab (24/7)",
  },
  {
    number: "1043",
    titleEn: "Punjab Women Toll-Free Helpline",
    titleUr: "پنجاب ویمن ٹول فری ہیلپ لائن",
    scope: "24/7 crisis & legal protection for women facing domestic abuse or harassment in Punjab",
  },
  {
    number: "1099",
    titleEn: "Ministry of Human Rights Helpline",
    titleUr: "وزارتِ انسانی حقوق مفت قانونی ہیلپ لائن",
    scope: "Federal toll-free human-rights violation intake & free legal aid referral",
  },
  {
    number: "1121",
    titleEn: "Child Protection & Welfare Bureau",
    titleUr: "چائلڈ پروٹیکشن ہیلپ لائن پنجاب",
    scope: "24/7 rescue and protection for abused, exploited, or endangered children",
  },
  {
    number: "1787",
    titleEn: "IGP Punjab Police Complaint Center",
    titleUr: "آئی جی پنجاب پولیس کمپلینٹ سینٹر",
    scope: "Police refusal to register FIR, custodial misconduct, or bribe demands",
  },
  {
    number: "1991",
    titleEn: "Cyber Crime Emergency Helpline",
    titleUr: "سائبر کرائم بلیک میلنگ رپورٹنگ",
    scope: "Online blackmail, non-consensual photos/videos, and digital extortion",
  },
];

export default function EmergencyHelpPage() {
  const { language } = useLanguage();

  const handleQuickSafeExit = () => {
    window.location.replace("https://www.google.com");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-md bg-[#962626] text-white p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/85 inline-flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            24/7 Verified Emergency & Crisis Directory
          </p>
          <h1 className="font-editorial text-2xl sm:text-4xl font-semibold">
            {language === "ur"
              ? "فوری ہنگامی مدد اور تحفظ کی ہیلپ لائنز"
              : "Immediate Emergency Help & Life-Safety Helplines"}
          </h1>
          <p className="text-sm text-white/90 leading-relaxed">
            {language === "ur"
              ? "فوری جسمانی خطرے، گھریلو تشدد یا غیر قانونی حراست کی صورت میں فوری نیچے دیے گئے سرکاری نمبروں پر کال کریں۔"
              : "If you or someone near you faces immediate physical danger, domestic violence, or unlawful custody, call these verified official responders immediately."}
          </p>
        </div>

        <Button
          type="button"
          onClick={handleQuickSafeExit}
          className="bg-white text-[#962626] hover:bg-[#FAF8F3] font-bold shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Quick Safe Exit</span>
        </Button>
      </div>

      <div className="divide-y divide-[#1E2420]/12 border border-[#1E2420]/15 rounded-md bg-white">
        {EMERGENCY_CONTACTS.map((item) => (
          <div
            key={item.number}
            className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold text-[#962626] tabular-nums">
                  <bdi>{item.number}</bdi>
                </span>
                <h2 className="font-editorial text-lg font-semibold text-[#14362D]">
                  {language === "ur" ? item.titleUr : item.titleEn}
                </h2>
              </div>
              <p className="text-sm text-[#525B54]">{item.scope}</p>
            </div>

            <a
              href={`tel:${item.number}`}
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded bg-[#14362D] text-white text-xs font-semibold hover:bg-[#1D4D40] shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>
                Dial <bdi>{item.number}</bdi>
              </span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
