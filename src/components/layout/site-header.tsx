"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PhoneCall, X } from "lucide-react";
import { HaqShieldLogo } from "@/components/brand/haq-shield-logo";
import { useLanguage } from "@/lib/i18n/language-context";
import type { AppLanguage } from "@/types/legal";

const LANGUAGE_OPTIONS: { code: AppLanguage; label: string; mobileLabel: string }[] = [
  { code: "en", label: "English", mobileLabel: "EN" },
  { code: "roman_ur", label: "Roman Urdu", mobileLabel: "Roman" },
  { code: "ur", label: "اردو", mobileLabel: "اردو" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/ask", label: t.navAskHaq },
    { href: "/rights", label: t.navRights },
    { href: "/laws", label: t.navLaws },
    { href: "/authorities", label: t.navAuthorities },
    { href: "/complaints", label: t.navComplaints },
    { href: "/analyzer", label: t.navAnalyzer },
    { href: "/dashboard", label: t.navDashboard },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#1E2420]/12 bg-[#FAF8F3]/95 backdrop-blur-sm">
      {/* Slim Civic Emergency Bar */}
      <div className="bg-[#14362D] text-[#FAF8F3] text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="text-[#FAF8F3]/90">{t.emergencyStripText}</p>
          <div className="flex items-center gap-4">
            <Link
              href="/emergency"
              className="font-semibold text-[#D6B882] hover:underline inline-flex items-center gap-1.5"
            >
              <PhoneCall className="w-3 h-3" aria-hidden="true" />
              <span>
                <bdi>15 / 1122 / 1043</bdi> — {t.emergencyCallNow}
              </span>
            </Link>
            <Link
              href="/admin"
              className="hidden sm:inline text-[#FAF8F3]/75 hover:text-white"
            >
              {t.navAdmin}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Institutional Navigation */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" aria-label="HAQ Pakistan AI Home" className="shrink-0">
          <span className="hidden sm:inline-flex">
            <HaqShieldLogo size="sm" />
          </span>
          <span className="inline-flex sm:hidden items-center gap-2">
            <HaqShieldLogo size="sm" showWordmark={false} />
            <span className="font-bold text-sm text-[#14362D]">HAQ Pakistan</span>
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-1"
        >
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  active
                    ? "text-[#14362D] bg-[#F1EFE8] border-b-2 border-[#14362D]"
                    : "text-[#525B54] hover:text-[#14362D] hover:bg-[#F1EFE8]/60"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Context-Preserving Language Switcher */}
          <div
            role="group"
            aria-label="Select Language"
            className="inline-flex items-center rounded border border-[#1E2420]/15 bg-white p-0.5"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                aria-label={opt.label}
                onClick={() => setLanguage(opt.code)}
                aria-pressed={language === opt.code}
                className={`px-2 sm:px-2.5 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                  language === opt.code
                    ? "bg-[#14362D] text-white"
                    : "text-[#525B54] hover:text-[#1E2420]"
                }`}
              >
                <span className="hidden sm:inline">{opt.label}</span>
                <span className="inline sm:hidden">{opt.mobileLabel}</span>
              </button>
            ))}
          </div>

          <Link
            href="/auth"
            className="hidden sm:inline-flex items-center h-8 px-3.5 rounded border border-[#1E2420]/20 bg-white text-xs font-semibold text-[#14362D] hover:border-[#14362D]"
          >
            {t.signIn}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-[#1E2420]/15 bg-white text-[#14362D]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="xl:hidden border-t border-[#1E2420]/10 bg-white px-4 py-4 space-y-1"
        >
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded text-sm font-medium ${
                  active
                    ? "bg-[#14362D] text-white"
                    : "text-[#1E2420] hover:bg-[#FAF8F3]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-2 border-t border-[#1E2420]/10 flex flex-wrap gap-2">
            <Link
              href="/emergency"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-2 px-3 rounded bg-[#962626] text-white text-xs font-semibold"
            >
              {t.navEmergency} (<bdi>15 / 1122</bdi>)
            </Link>
            <Link
              href="/auth"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-2 px-3 rounded bg-[#14362D] text-white text-xs font-semibold"
            >
              {t.signIn}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center py-2 px-3 rounded border border-[#1E2420]/15 text-[#14362D] text-xs font-semibold"
            >
              {t.navAdmin}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
