"use client";

import React from "react";
import { LogOut, PhoneCall, ShieldAlert } from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";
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
    // Safety quick-exit for domestic abuse victims monitoring screen
    window.location.replace("https://www.google.com");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl bg-[#9E2A2B] text-white p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <Badge className="bg-white/15 text-white border border-white/25">
            <ShieldAlert className="w-3.5 h-3.5" />
            24/7 Verified Emergency & Crisis Directory
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-bold">
            {language === "ur"
              ? "فوری ہنگامی مدد اور تحفظ کی ہیلپ لائنز"
              : "Immediate Emergency Help & Life-Safety Helplines"}
          </h1>
          <p className="text-sm text-white/90 leading-relaxed">
            {language === "ur"
              ? "اگر آپ یا کوئی اور شخص اس وقت فوری جسمانی خطرے، گھریلو تشدد یا غیر قانونی حراست میں ہے تو اے آئی چیٹ کا انتظار نہ کریں — فوری نیچے دیے گئے سرکاری نمبروں پر کال کریں۔"
              : "If you or someone near you faces immediate physical danger, domestic violence, or unlawful custody, do not wait for written applications—call the verified official emergency responders below immediately."}
          </p>
        </div>

        <Button
          type="button"
          onClick={handleQuickSafeExit}
          className="bg-white text-[#9E2A2B] hover:bg-[#F8F7F2] font-bold shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Quick Safe Exit (Google)</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {EMERGENCY_CONTACTS.map((item) => (
          <div
            key={item.number}
            className="rounded-2xl bg-white border border-[#202923]/12 p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 text-2xl font-extrabold text-[#9E2A2B] tabular-nums">
                <PhoneCall className="w-5 h-5" />
                <bdi>{item.number}</bdi>
              </span>
              <h2 className="font-bold text-[#123C32] text-lg">
                {language === "ur" ? item.titleUr : item.titleEn}
              </h2>
              <p className="text-xs text-[#4C5850] leading-relaxed">
                {item.scope}
              </p>
            </div>

            <a
              href={`tel:${item.number}`}
              className="inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-[#123C32] text-white text-xs font-semibold hover:bg-[#1B5545]"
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
