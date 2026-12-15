"use client";

import React from "react";
import Link from "next/link";
import { HaqShieldLogo } from "@/components/brand/haq-shield-logo";
import { useLanguage } from "@/lib/i18n/language-context";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#123C32] text-[#F8F7F2] border-t border-[#C9A96E]/20 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#F8F7F2]/12">
          <div className="md:col-span-2 space-y-4">
            <HaqShieldLogo variant="gold-on-dark" size="md" />
            <p className="text-sm text-[#F8F7F2]/80 max-w-xl leading-relaxed">
              {t.disclaimerShort}
            </p>
            <p className="text-xs text-[#C9A96E]">
              Official Sources Referenced: Pakistan Code • Punjab Laws • National Assembly • Ombudsman Punjab • Wafaqi Mohtasib • Ministry of Human Rights • NCHR
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#C9A96E] text-xs uppercase tracking-wider">
              Citizen Tools
            </h3>
            <ul className="space-y-2 text-[#F8F7F2]/85">
              <li><Link href="/ask" className="hover:text-white">{t.navAskHaq}</Link></li>
              <li><Link href="/rights" className="hover:text-white">{t.navRights}</Link></li>
              <li><Link href="/laws" className="hover:text-white">{t.navLaws}</Link></li>
              <li><Link href="/authorities" className="hover:text-white">{t.navAuthorities}</Link></li>
              <li><Link href="/complaints" className="hover:text-white">{t.navComplaints}</Link></li>
              <li><Link href="/analyzer" className="hover:text-white">{t.navAnalyzer}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#C9A96E] text-xs uppercase tracking-wider">
              Governance, Privacy & Safety
            </h3>
            <ul className="space-y-2 text-[#F8F7F2]/85">
              <li><Link href="/emergency" className="text-[#ffb4b4] font-medium hover:text-white">{t.navEmergency}</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">{t.navDashboard} & Data Erasure</Link></li>
              <li><Link href="/feedback" className="hover:text-white">Report Outdated / Incorrect Info</Link></li>
              <li><Link href="/admin" className="hover:text-white">Human Legal Verification Queue</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/legal/terms" className="hover:text-white">Terms of Use & Legal Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#F8F7F2]/65">
          <p>© {new Date().getFullYear()} HAQ Pakistan AI. Free Public-Interest Civic Technology. Phase 1: Punjab & Federal Law.</p>
          <p>
            Emergency Helplines: <bdi>Police 15 • Rescue 1122 • Women 1043 • MoHR 1099 • Ombudsman 1050 / 1055</bdi>
          </p>
        </div>
      </div>
    </footer>
  );
}
