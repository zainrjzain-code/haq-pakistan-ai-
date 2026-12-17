"use client";

import React from "react";
import Link from "next/link";
import { HaqShieldLogo } from "@/components/brand/haq-shield-logo";
import { useLanguage } from "@/lib/i18n/language-context";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#14362D] text-[#FAF8F3] border-t border-[#B08D57]/25 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#FAF8F3]/12">
          <div className="md:col-span-5 space-y-4">
            <HaqShieldLogo variant="gold-on-dark" size="md" />
            <p className="text-sm text-[#FAF8F3]/80 max-w-md leading-relaxed">
              {t.disclaimerShort}
            </p>
            <p className="text-xs text-[#D6B882]">
              Sources: Pakistan Code • Punjab Laws • National Assembly • Ombudsman Punjab • Wafaqi Mohtasib • MoHR • NCHR
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#D6B882] text-xs uppercase tracking-wider">
              Public Services
            </h3>
            <ul className="space-y-2 text-[#FAF8F3]/85">
              <li><Link href="/ask" className="hover:text-white">{t.navAskHaq}</Link></li>
              <li><Link href="/rights" className="hover:text-white">{t.navRights}</Link></li>
              <li><Link href="/laws" className="hover:text-white">{t.navLaws}</Link></li>
              <li><Link href="/authorities" className="hover:text-white">{t.navAuthorities}</Link></li>
              <li><Link href="/complaints" className="hover:text-white">{t.navComplaints}</Link></li>
              <li><Link href="/analyzer" className="hover:text-white">{t.navAnalyzer}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <h3 className="font-semibold text-[#D6B882] text-xs uppercase tracking-wider">
              Safety, Verification & Privacy
            </h3>
            <ul className="space-y-2 text-[#FAF8F3]/85">
              <li><Link href="/emergency" className="text-[#ffcccc] font-medium hover:text-white">{t.navEmergency} (<bdi>15 • 1122 • 1043 • 1099</bdi>)</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">{t.navDashboard} & Data Deletion</Link></li>
              <li><Link href="/feedback" className="hover:text-white">Report Inaccurate Law or Contact</Link></li>
              <li><Link href="/admin" className="hover:text-white">Human Legal Verification Queue</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/legal/terms" className="hover:text-white">Terms of Use & Legal Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#FAF8F3]/65">
          <p>© {new Date().getFullYear()} HAQ Pakistan. Public-Interest Civic Information Service (Phase 1: Punjab & Federal Law).</p>
          <p>
            Emergency Helplines: <bdi>15 • 1122 • 1043 • 1099 • 1050 • 1055</bdi>
          </p>
        </div>
      </div>
    </footer>
  );
}
