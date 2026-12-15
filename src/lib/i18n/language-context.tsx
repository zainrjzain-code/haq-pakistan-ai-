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
    brandTagline: "Citizen Rights & Verified Legal Action",
    navAskHaq: "Ask Haq AI",
    navRights: "Know Your Rights",
    navLaws: "Verified Laws",
    navAuthorities: "Authorities & Helplines",
    navComplaints: "Complaint Builder",
    navAnalyzer: "Document Analyzer",
    navDashboard: "My Cases",
    navEmergency: "Emergency Help",
    navAdmin: "Admin Review",
    signIn: "Citizen Sign In",
    signOut: "Sign Out",
    heroBadge: "Phase 1: Punjab & Federal Statutory Coverage • Verified Official Sources",
    heroTitle: "Understand your rights. Find the exact law. Take practical legal action.",
    heroSubtitle:
      "Built for everyday Pakistani citizens in Urdu, Roman Urdu, and English—grounded exclusively in human-verified statutes, official government authorities, and zero-fee complaint mechanisms.",
    heroInputPlaceholder:
      "Describe what happened (e.g., 'Police refusing to register FIR in Lahore' or 'Landlord threatening eviction without notice')...",
    heroCtaAsk: "Get Verified Guidance",
    heroCtaBrowse: "Explore Rights Categories",
    emergencyStripText:
      "In immediate physical danger? Call Police 15, Rescue 1122, Women Helpline 1043, or Human Rights 1099.",
    emergencyCallNow: "Emergency Directory",
    disclaimerShort:
      "HAQ Pakistan AI provides verified statutory information and document preparation tools—not a lawyer or guaranteed legal outcome.",
  },
  ur: {
    brandTagline: "شہری حقوق اور تصدیق شدہ قانونی رہنمائی",
    navAskHaq: "حق اے آئی سے پوچھیں",
    navRights: "اپنے حقوق جانیں",
    navLaws: "تصدیق شدہ قوانین",
    navAuthorities: "سرکاری ادارے و ہیلپ لائنز",
    navComplaints: "درخواست نویس",
    navAnalyzer: "دستاویز تجزیہ کار",
    navDashboard: "میرے کیسز",
    navEmergency: "ہنگامی مدد",
    navAdmin: "ایڈمن تصدیق",
    signIn: "سائن ان",
    signOut: "سائن آؤٹ",
    heroBadge: "مرحلہ اول: پنجاب اور وفاقی قوانین • سرکاری ذرائع سے تصدیق شدہ",
    heroTitle: "اپنے قانونی حقوق سمجھیں، متعلقہ قانون جانیں اور عملی قانونی قدم اٹھائیں۔",
    heroSubtitle:
      "عام پاکستانی شہریوں کے لیے اردو، رومن اردو اور انگریزی میں سادہ قانونی رہنمائی — صرف انسانی تصدیق شدہ قوانین، درست سرکاری محکموں اور مفت شکایتی طریقہ کار پر مبنی۔",
    heroInputPlaceholder:
      "اپنا مسئلہ سادہ الفاظ میں لکھیں (مثلاً: 'تھانہ ایف آئی آر درج نہیں کر رہا' یا 'مکان مالک بغیر نوٹس نکال رہا ہے')...",
    heroCtaAsk: "تصدیق شدہ رہنمائی حاصل کریں",
    heroCtaBrowse: "شہری حقوق کے شعبے دیکھیں",
    emergencyStripText:
      "فوری خطرے کی صورت میں پولیس 15، ریسکیو 1122، ویمن ہیلپ لائن 1043 یا انسانی حقوق 1099 پر کال کریں۔",
    emergencyCallNow: "ہنگامی ہیلپ لائنز",
    disclaimerShort:
      "حق پاکستان اے آئی تصدیق شدہ قانونی معلومات اور درخواست سازی میں مدد فراہم کرتا ہے؛ یہ وکیل کا متبادل یا عدالتی فیصلے کی ضمانت نہیں ہے۔",
  },
  roman_ur: {
    brandTagline: "Shehri Huqooq aur Tasdeeq-Shuda Qanooni Rehnumai",
    navAskHaq: "Ask Haq AI",
    navRights: "Apnay Huqooq Janain",
    navLaws: "Verified Qawaneen",
    navAuthorities: "Idaray aur Helplines",
    navComplaints: "Complaint Builder",
    navAnalyzer: "Document Analyzer",
    navDashboard: "Meray Cases",
    navEmergency: "Emergency Madad",
    navAdmin: "Admin Review",
    signIn: "Sign In",
    signOut: "Sign Out",
    heroBadge: "Phase 1: Punjab aur Wafaqi Qawaneen • Sarkari Zaraye se Verified",
    heroTitle: "Apnay huqooq samjhain. Sahi qanoon dhoondain. Amali qanooni qadam uthain.",
    heroSubtitle:
      "Aam Pakistani shehriyon ke liye Urdu, Roman Urdu aur English mein asaan rehnumai—sirf verified qawaneen, durust sarkari idaron aur muft shikayati tareeqon par mabni.",
    heroInputPlaceholder:
      "Apna masla asaan alfaz mein likhain (maslan: 'Thana FIR darj nahi kar raha' ya 'Makan malik bina notice nikal raha hai')...",
    heroCtaAsk: "Verified Rehnumai Lain",
    heroCtaBrowse: "Huqooq Categories Dekhain",
    emergencyStripText:
      "Fori khatray mein Police 15, Rescue 1122, Women Helpline 1043 ya Human Rights 1099 par rabta karain.",
    emergencyCallNow: "Emergency Helplines",
    disclaimerShort:
      "HAQ Pakistan AI tasdeeq-shuda qanooni maloomat deta hai—yeh wakeel ka mutabadil ya faislay ki guarantee nahi.",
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
      // Ignore storage access errors in private browsing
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
