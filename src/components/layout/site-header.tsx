"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  FileCheck2,
  FileText,
  FolderKanban,
  Languages,
  Menu,
  MessageSquareText,
  Scale,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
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
    { href: "/ask", label: t.navAskHaq, icon: MessageSquareText },
    { href: "/rights", label: t.navRights, icon: BookOpen },
    { href: "/laws", label: t.navLaws, icon: Scale },
    { href: "/authorities", label: t.navAuthorities, icon: Building2 },
    { href: "/complaints", label: t.navComplaints, icon: FileText },
    { href: "/analyzer", label: t.navAnalyzer, icon: FileCheck2 },
    { href: "/dashboard", label: t.navDashboard, icon: FolderKanban },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#202923]/10 bg-[#F8F7F2]/95 backdrop-blur-md">
      {/* Top Emergency & Trust Bar */}
      <div className="bg-[#123C32] text-[#F8F7F2] text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[#C9A96E] shrink-0" aria-hidden="true" />
            <span>{t.emergencyStripText}</span>
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/emergency"
              className="font-semibold text-[#C9A96E] hover:underline inline-flex items-center gap-1"
            >
              <bdi>15 / 1122 / 1043 / 1099</bdi> — {t.emergencyCallNow}
            </Link>
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-[#F8F7F2]/80 hover:text-white"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A96E]" />
              {t.navAdmin}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link href="/" aria-label="HAQ Pakistan AI Home" className="shrink-0">
          <span className="hidden sm:inline-flex">
            <HaqShieldLogo size="sm" />
          </span>
          <span className="inline-flex sm:hidden items-center gap-2">
            <HaqShieldLogo size="sm" showWordmark={false} />
            <span className="font-bold text-sm text-[#123C32]">HAQ AI</span>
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
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#123C32] text-white"
                    : "text-[#202923] hover:bg-[#202923]/6"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Context-Preserving Trilingual Switcher */}
          <div
            role="group"
            aria-label="Select Language"
            className="inline-flex items-center rounded-xl bg-white border border-[#202923]/15 p-0.5"
          >
            <Languages
              className="w-3.5 h-3.5 text-[#1B5545] ms-2 me-1 hidden sm:block"
              aria-hidden="true"
            />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                aria-label={opt.label}
                onClick={() => setLanguage(opt.code)}
                aria-pressed={language === opt.code}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  language === opt.code
                    ? "bg-[#123C32] text-white"
                    : "text-[#202923] hover:bg-[#F8F7F2]"
                }`}
              >
                <span className="hidden sm:inline">{opt.label}</span>
                <span className="inline sm:hidden">{opt.mobileLabel}</span>
              </button>
            ))}
          </div>

          <Link
            href="/auth"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white border border-[#202923]/15 text-xs font-semibold text-[#123C32] hover:border-[#123C32]/40"
          >
            <UserCheck className="w-3.5 h-3.5" />
            {t.signIn}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-[#202923]/15 text-[#123C32]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="xl:hidden border-t border-[#202923]/10 bg-white px-4 py-4 space-y-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-[#123C32] text-white"
                    : "text-[#202923] hover:bg-[#F8F7F2]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[#202923]/10 flex flex-wrap gap-2">
            <Link
              href="/emergency"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-2.5 px-3 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold"
            >
              {t.navEmergency} (<bdi>15 / 1122 / 1099</bdi>)
            </Link>
            <Link
              href="/auth"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-2.5 px-3 rounded-xl bg-[#123C32] text-white text-xs font-semibold"
            >
              {t.signIn}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center py-2 px-3 rounded-xl border border-[#202923]/15 text-[#123C32] text-xs font-semibold"
            >
              {t.navAdmin}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
