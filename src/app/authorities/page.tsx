"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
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
      <div className="space-y-2 pb-6 border-b border-[#1E2420]/12">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4D40]">
          Official Public Offices, Courts, Ombudsmen & Helplines
        </p>
        <h1 className="font-editorial text-2xl sm:text-4xl font-semibold text-[#14362D]">
          {language === "ur"
            ? "متعلقہ سرکاری ادارے اور تصدیق شدہ ہیلپ لائنز"
            : "Authority Finder & Helpline Directory"}
        </h1>
        <p className="text-sm sm:text-base text-[#525B54] max-w-3xl">
          {language === "ur"
            ? "صوبائی محکموں کے لیے محتسب پنجاب (1050) جبکہ بجلی، گیس، نادرا اور پاسپورٹ کے لیے وفاقی محتسب (1055) سے رجوع کریں۔"
            : "Locate the exact department, ombudsman, tribunal, or toll-free helpline with transparent filing-fee disclosures."}
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-md bg-white border border-[#1E2420]/15 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 flex items-center gap-2.5 rounded bg-[#FAF8F3] border border-[#1E2420]/18 px-3 py-2">
          <Search className="w-4 h-4 text-[#525B54]" />
          <label htmlFor="authority-search" className="sr-only">
            Search authority or helpline
          </label>
          <input
            id="authority-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Ombudsman, 1050, 1055, 1787, 1099, 1043, Consumer Court, Rent Tribunal..."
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
            className="w-full h-10 rounded bg-[#FAF8F3] border border-[#1E2420]/18 px-3 text-xs font-semibold"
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

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((auth) => {
          const isSaved = savedSlugs.includes(auth.slug);
          return (
            <div
              key={auth.id}
              className="rounded-md bg-white border border-[#1E2420]/15 p-6 flex flex-col justify-between space-y-4"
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
                      <Badge variant="emergency">Emergency</Badge>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleBookmark(auth.slug)}
                    aria-pressed={isSaved}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded border cursor-pointer ${
                      isSaved
                        ? "bg-[#14362D] text-[#D6B882] border-[#14362D]"
                        : "bg-[#FAF8F3] text-[#1E2420] border-[#1E2420]/15"
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? "Saved" : "Save"}</span>
                  </button>
                </div>

                <h2 className="font-editorial text-lg font-semibold text-[#14362D]">
                  {language === "ur" ? auth.nameUr : auth.nameEn}
                </h2>
                <p className="text-sm text-[#525B54] leading-relaxed">
                  {auth.mandateSummary[language]}
                </p>

                {auth.contacts.map((cnt) => (
                  <div
                    key={cnt.id}
                    className="rounded bg-[#FAF8F3] p-3.5 text-xs space-y-1 border border-[#1E2420]/10"
                  >
                    {cnt.helplineNumber && (
                      <p className="font-bold text-[#14362D] text-sm inline-flex items-center gap-1.5">
                        <PhoneCall className="w-4 h-4 text-[#1D4D40]" />
                        <span>
                          Helpline: <bdi>{cnt.helplineNumber}</bdi>
                        </span>
                        {cnt.isTollFree && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#1D4D40]/15 text-[#14362D]">
                            Toll-Free
                          </span>
                        )}
                      </p>
                    )}
                    <p className="text-[#525B54]">
                      <strong>Office:</strong>{" "}
                      {language === "ur" ? cnt.addressUr : cnt.addressEn}
                    </p>
                    <p className="text-[#525B54]">
                      <strong>Hours:</strong> <bdi>{cnt.operatingHours}</bdi>
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#1E2420]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <a
                  href={auth.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#14362D] hover:underline inline-flex items-center gap-1"
                >
                  <span>Official Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Link
                  href={`/complaints?authority=${encodeURIComponent(auth.nameEn)}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#1D4D40] hover:underline"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>Draft Complaint to This Office</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Verified Filing Procedures & Fee Records */}
      <section className="space-y-4 pt-4">
        <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#14362D]">
          {language === "ur"
            ? "شکایت درج کروانے کا طریقہ کار اور فیس"
            : "Verified Filing Procedures & Fee Records"}
        </h2>
        <div className="divide-y divide-[#1E2420]/12 border border-[#1E2420]/15 rounded-md bg-white">
          {COMPLAINT_PROCEDURES.map((proc) => (
            <div key={proc.id} className="p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-editorial text-lg font-semibold text-[#14362D]">
                  {proc.title[language]}
                </h3>
                <Badge variant="verified">
                  {proc.feeSummary.isFree
                    ? "Official Fee: PKR 0 (Free)"
                    : `Fee: PKR ${proc.feeSummary.amountPkr}`}
                </Badge>
              </div>
              <ol className="space-y-1.5 text-sm text-[#1E2420]">
                {proc.steps.map((st) => (
                  <li key={st.en} className="leading-relaxed">
                    {st[language]}
                  </li>
                ))}
              </ol>
              <p className="text-xs text-[#1D4D40] bg-[#FAF8F3] p-3 rounded border border-[#1E2420]/10">
                {proc.feeSummary.note[language]}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
