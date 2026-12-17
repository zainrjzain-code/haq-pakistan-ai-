"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { AppLanguage } from "@/types/legal";

export interface UIStrings {
  brandTagline: string;
  navAskHaq: string;
  navRights: string;
  navLaws: string;
  navAuthorities: string;
  navComplaints: string;
  navAnalyzer: string;
  navDashboard: string;
  navEmergency: string;
  navAdmin: string;
  signIn: string;
  signOut: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroInputPlaceholder: string;
  heroCtaAsk: string;
  heroCtaBrowse: string;
  emergencyStripText: string;
  emergencyCallNow: string;
  disclaimerShort: string;
}

export const UI_DICTIONARY: Record<AppLanguage, UIStrings> = {
  en: {
    brandTagline: "Citizen Rights & Public Legal Guidance",
    navAskHaq: "Guided Help",
    navRights: "Rights Guides",
    navLaws: "Statutes",
    navAuthorities: "Authorities",
    navComplaints: "Complaints",
    navAnalyzer: "Documents",
    navDashboard: "My Cases",
    navEmergency: "Emergency",
    navAdmin: "Verification",
    signIn: "Sign In",
    signOut: "Sign Out",
    heroBadge: "Public Legal Information • Punjab & Federal Law",
    heroTitle: "Understand your rights. Know the law. Take the right next step.",
    heroSubtitle:
      "Plain-language guidance in Urdu, Roman Urdu, and English—grounded in official Pakistani statutes and public complaint procedures.",
    heroInputPlaceholder:
      "Describe your situation (e.g. Police refusing FIR in Lahore, or unpaid wages)...",
    heroCtaAsk: "Seek Guidance",
    heroCtaBrowse: "Browse Rights Guides",
    emergencyStripText:
      "Immediate danger? Call Police 15, Rescue 1122, Women 1043, or Human Rights 1099.",
    emergencyCallNow: "Emergency Directory",
    disclaimerShort:
      "HAQ Pakistan provides verified statutory information and document templates—not formal legal representation or guaranteed court outcomes.",
  },
  ur: {
    brandTagline: "شہری حقوق اور عوامی قانونی رہنمائی",
    navAskHaq: "رہنمائی حاصل کریں",
    navRights: "حقوق کے کتابچے",
    navLaws: "قوانین",
    navAuthorities: "ادارے",
    navComplaints: "درخواست نویس",
    navAnalyzer: "دستاویزات",
    navDashboard: "میرے کیسز",
    navEmergency: "ہنگامی مدد",
    navAdmin: "تصدیق",
    signIn: "سائن ان",
    signOut: "سائن آؤٹ",
    heroBadge: "عوامی قانونی معلومات • پنجاب اور وفاقی قوانین",
    heroTitle: "اپنے قانونی حقوق سمجھیں، متعلقہ قانون جانیں اور درست قدم اٹھائیں۔",
    heroSubtitle:
      "اردو، رومن اردو اور انگریزی میں سادہ قانونی رہنمائی — تصدیق شدہ پاکستانی قوانین اور سرکاری شکایتی طریقہ کار پر مبنی۔",
    heroInputPlaceholder:
      "اپنا مسئلہ مختصراً لکھیں (مثلاً: تھانہ ایف آئی آر درج نہیں کر رہا)...",
    heroCtaAsk: "رہنمائی حاصل کریں",
    heroCtaBrowse: "حقوق کے کتابچے دیکھیں",
    emergencyStripText:
      "فوری خطرہ ہو تو پولیس 15، ریسکیو 1122، ویمن 1043 یا انسانی حقوق 1099 پر کال کریں۔",
    emergencyCallNow: "ہنگامی ہیلپ لائنز",
    disclaimerShort:
      "حق پاکستان تصدیق شدہ قانونی معلومات اور درخواست کے فارمیٹس فراہم کرتا ہے؛ یہ وکیل کا متبادل یا عدالتی فیصلے کی ضمانت نہیں ہے۔",
  },
  roman_ur: {
    brandTagline: "Shehri Huqooq aur Awami Qanooni Rehnumai",
    navAskHaq: "Guided Help",
    navRights: "Huqooq Guides",
    navLaws: "Qawaneen",
    navAuthorities: "Idaray",
    navComplaints: "Complaints",
    navAnalyzer: "Documents",
    navDashboard: "Meray Cases",
    navEmergency: "Emergency",
    navAdmin: "Verification",
    signIn: "Sign In",
    signOut: "Sign Out",
    heroBadge: "Awami Qanooni Maloomat • Punjab aur Wafaqi Qawaneen",
    heroTitle: "Apnay huqooq samjhain. Qanoon janain. Sahi qadam uthain.",
    heroSubtitle:
      "Urdu, Roman Urdu aur English mein asaan rehnumai—tasdeeq-shuda Pakistani qawaneen aur sarkari shikayat ke tareeqon par mabni.",
    heroInputPlaceholder:
      "Apna masla mukhtasiran likhain (maslan: Thana FIR darj nahi kar raha)...",
    heroCtaAsk: "Rehnumai Lain",
    heroCtaBrowse: "Huqooq Guides Dekhain",
    emergencyStripText:
      "Fori khatray mein Police 15, Rescue 1122, Women 1043 ya Human Rights 1099 par call karain.",
    emergencyCallNow: "Emergency Directory",
    disclaimerShort:
      "HAQ Pakistan tasdeeq-shuda qanooni maloomat deta hai—yeh wakeel ka mutabadil ya faislay ki guarantee nahi.",
  },
};

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  isRtl: boolean;
  t: UIStrings;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => undefined,
  isRtl: false,
  t: UI_DICTIONARY.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("haq_language") as AppLanguage | null;
      if (saved === "en" || saved === "ur" || saved === "roman_ur") {
        setLanguageState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    const dir = language === "ur" ? "rtl" : "ltr";
    const htmlLang = language === "ur" ? "ur" : "en";
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", htmlLang);
    try {
      window.localStorage.setItem("haq_language", language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: setLanguageState,
        isRtl: language === "ur",
        t: UI_DICTIONARY[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
