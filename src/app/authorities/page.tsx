"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Building2,
  ExternalLink,
  FileSignature,
  PhoneCall,
  Search,
} from "lucide-react";
import {
  COMPLAINT_PROCEDURES,
  getApprovedAuthorities,
} from "@/data/verified-legal-kb";
import { Badge } from "@/components/ui/primitives";
import { useLanguage } from "@/lib/i18n/language-context";

export default function AuthoritiesPage() {
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  const authorities = useMemo(() => getApprovedAuthorities(), []);

  useEffect(() => {
    fetch("/api/cases")
      .then((r) => r.json())
      .then((d: { savedAuthoritySlugs?: string[] }) => {
        if (Array.isArray(d.savedAuthoritySlugs)) {
          setSavedSlugs(d.savedAuthoritySlugs);
        }
      })
      .catch(() => undefined);
  }, []);

  const handleBookmark = async (slug: string) => {
    try {
      const resp = await fetch("/api/cases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "toggle_authority", authoritySlug: slug }),
      });
      const data = (await resp.json()) as { slugs?: string[] };
      if (Array.isArray(data.slugs)) setSavedSlugs(data.slugs);
    } catch {
      // Ignore transient error
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return authorities.filter((auth) => {
      if (typeFilter !== "all" && auth.authorityType !== typeFilter) return false;
      if (!q) return true;
      const text = [
        auth.nameEn,
        auth.nameUr,
        auth.district,
        auth.mandateSummary.en,
        auth.mandateSummary.ur,
        auth.mandateSummary.roman_ur,
        ...auth.contacts.map((c) => `${c.helplineNumber ?? ""} ${c.addressEn}`),
      ]
        .join(" ")
        .toLowerCase();
      return text.includes(q);
    });
  }, [authorities, query, typeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-3">
        <Badge variant="verified">
          <Building2 className="w-3.5 h-3.5" />
          Verified Government Authorities, Courts, Ombudsmen & Helplines
        </Badge>
        <h1 className="text-2xl sm:text-4xl font-bold text-[#123C32]">
          {language === "ur"
            ? "متعلقہ سرکاری ادارے اور تصدیق شدہ ہیلپ لائنز"
            : "Authority Finder & Official Helpline Directory"}
        </h1>
        <p className="text-sm sm:text-base text-[#4C5850] max-w-3xl">
          {language === "ur"
            ? "جانیں کہ آپ کی شکایت کس فورم میں جائے گی — صوبائی محکموں کے لیے محتسب پنجاب (1050) جبکہ بجلی، گیس، نادرا اور پاسپورٹ کے لیے وفاقی محتسب (1055)۔"
            : "Find the exact department, ombudsman, tribunal, or toll-free helpline for your grievance—with zero unverified phone numbers and transparent fee disclosures."}
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-[#202923]/12 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 flex items-center gap-2.5 rounded-xl bg-[#F8F7F2] border border-[#202923]/15 px-3.5 py-2.5">
          <Search className="w-4 h-4 text-[#1B5545]" />
          <label htmlFor="authority-search" className="sr-only">
            Search authority or helpline
          </label>
          <input
            id="authority-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Ombudsman, 1050, 1055, 1787, 1099, 1043, Consumer Court, Rent Tribunal, FIA..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <label htmlFor="authority-type" className="sr-only">
            Filter by authority type
          </label>
          <select
            id="authority-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full h-11 rounded-xl bg-[#F8F7F2] border border-[#202923]/15 px-3 text-xs font-semibold"
          >
            <option value="all">All Authority Types</option>
            <option value="ombudsman">Ombudsmen (Zero-Fee Redressal)</option>
            <option value="helpline">24/7 Emergency & Legal Helplines</option>
            <option value="court">Courts & Rent / Consumer Tribunals</option>
            <option value="police">Police & Oversight</option>
            <option value="commission">Human Rights & RTI Commissions</option>
            <option value="department">Provincial Departments</option>
            <option value="regulator">Cyber Crime / Federal Regulators</option>
          </select>
        </div>
      </div>

      {/* Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((auth) => {
          const isSaved = savedSlugs.includes(auth.slug);
          return (
            <div
              key={auth.id}
              className="rounded-2xl bg-white border border-[#202923]/12 p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        auth.jurisdictionCode === "PK-FED" ? "federal" : "punjab"
                      }
                    >
                      {auth.jurisdictionCode === "PK-FED"
                        ? "Federal Authority"
                        : "Punjab Authority"}
                    </Badge>
                    {auth.isEmergency && (
                      <Badge variant="emergency">Emergency / Crisis</Badge>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleBookmark(auth.slug)}
                    aria-pressed={isSaved}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer ${
                      isSaved
                        ? "bg-[#123C32] text-[#C9A96E] border-[#123C32]"
                        : "bg-[#F8F7F2] text-[#202923] border-[#202923]/15"
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? "Saved" : "Save"}</span>
                  </button>
                </div>

                <h2 className="text-lg font-bold text-[#123C32]">
                  {language === "ur" ? auth.nameUr : auth.nameEn}
                </h2>
                <p className="text-sm text-[#4C5850] leading-relaxed">
                  {auth.mandateSummary[language]}
                </p>

                {auth.contacts.map((cnt) => (
                  <div
                    key={cnt.id}
                    className="rounded-xl bg-[#F8F7F2] p-3.5 text-xs space-y-1 border border-[#202923]/8"
                  >
                    {cnt.helplineNumber && (
                      <p className="font-bold text-[#123C32] text-sm inline-flex items-center gap-1.5">
                        <PhoneCall className="w-4 h-4 text-[#1B5545]" />
                        <span>
                          Helpline: <bdi>{cnt.helplineNumber}</bdi>
                        </span>
                        {cnt.isTollFree && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#1B5545]/15 text-[#123C32]">
                            Toll-Free
                          </span>
                        )}
                      </p>
                    )}
                    <p className="text-[#4C5850]">
                      <strong>Office:</strong>{" "}
                      {language === "ur" ? cnt.addressUr : cnt.addressEn}
                    </p>
                    <p className="text-[#4C5850]">
                      <strong>Hours:</strong> <bdi>{cnt.operatingHours}</bdi>
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#202923]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <a
                  href={auth.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#123C32] hover:underline inline-flex items-center gap-1"
                >
                  <span>Official Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Link
                  href={`/complaints?authority=${encodeURIComponent(auth.nameEn)}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#1B5545] hover:underline"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>Draft Complaint to This Office</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Verified Filing Procedures & Fee Transparency */}
      <section className="space-y-4 pt-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#123C32]">
          {language === "ur"
            ? "شکایت درج کروانے کا تصدیق شدہ طریقہ کار اور فیس کی تفصیل"
            : "Verified Filing Procedures & Official Fee Records"}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {COMPLAINT_PROCEDURES.map((proc) => (
            <div
              key={proc.id}
              className="rounded-2xl bg-white border border-[#202923]/12 p-5 space-y-3"
            >
              <Badge variant="verified">
                {proc.feeSummary.isFree
                  ? "Official Filing Fee: PKR 0 (Free)"
                  : `Fee: PKR ${proc.feeSummary.amountPkr}`}
              </Badge>
              <h3 className="font-bold text-[#123C32]">
                {proc.title[language]}
              </h3>
              <ol className="space-y-2 text-xs text-[#202923]">
                {proc.steps.map((st) => (
                  <li key={st.en} className="leading-relaxed">
                    {st[language]}
                  </li>
                ))}
              </ol>
              <p className="text-[11px] text-[#1B5545] bg-[#F8F7F2] p-2.5 rounded-lg">
                {proc.feeSummary.note[language]}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
