"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileCheck2,
  Lock,
  Upload,
} from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";
import { useLanguage } from "@/lib/i18n/language-context";

interface AnalyzedDocItem {
  id: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  aiConsentGranted: boolean;
  signedDownloadUrl: string | null;
  createdAt: string;
  analysisSummary: {
    documentKind: string;
    detectedStatutes: string[];
    detectedDates: string[];
    piiRedactedCount: number;
    keyFindings: string[];
    suggestedNextSteps: string[];
    aiProviderUsed: string;
  };
}

export default function DocumentAnalyzerPage() {
  const { language } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [userNotes, setUserNotes] = useState("");
  const [aiConsent, setAiConsent] = useState(false);
  const [docs, setDocs] = useState<AnalyzedDocItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/documents/analyze")
      .then((r) => r.json())
      .then((d: { documents?: AnalyzedDocItem[] }) => {
        if (Array.isArray(d.documents)) setDocs(d.documents);
      })
      .catch(() => undefined);
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Please choose a PDF, PNG, JPEG, or TXT document (max 5 MB).");
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("userNotes", userNotes);
      fd.append("aiConsent", aiConsent ? "true" : "false");

      const resp = await fetch("/api/documents/analyze", {
        method: "POST",
        body: fd,
      });

      const data = (await resp.json()) as {
        error?: string;
        document?: AnalyzedDocItem;
      };

      if (!resp.ok || !data.document) {
        throw new Error(data.error ?? "Upload validation failed.");
      }

      setDocs((prev) => [data.document!, ...prev]);
      setFile(null);
      setUserNotes("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <Badge variant="verified">
          <Lock className="w-3.5 h-3.5" />
          Private Storage • Magic-Byte MIME Validation • Signed Download URLs
        </Badge>
        <h1 className="text-2xl sm:text-4xl font-bold text-[#14362D]">
          {language === "ur"
            ? "محفوظ قانونی دستاویز تجزیہ کار"
            : "Privacy-First Legal Document Analyzer"}
        </h1>
        <p className="text-sm sm:text-base text-[#525B54] max-w-3xl">
          {language === "ur"
            ? "کرایہ نامہ، نوٹس، بل یا ملازمت کا خط اپ لوڈ کریں۔ تمام فائلیں پرائیویٹ اسٹوریج میں مختصر مدت کے سائنڈ لنکس کے ساتھ محفوظ ہوتی ہیں اور آپ کی واضح اجازت کے بغیر کسی بیرونی اے آئی ماڈل کو نہیں بھیجی جاتیں۔"
            : "Inspect tenancy agreements, notices, disputed utility bills, or contracts. Uploaded files are treated as untrusted binary data, verified by magic bytes (<= 5 MB), and never sent to an external free-tier AI provider without your explicit consent."}
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded bg-[#FEF6F6] border border-[#962626]/30 text-[#962626] px-4 py-3 text-sm flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Form */}
        <form
          onSubmit={handleUpload}
          className="lg:col-span-5 rounded-md bg-white border border-[#1E2420]/12 p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="doc-file-input"
              className="block text-xs font-bold text-[#14362D] mb-2"
            >
              Select Document (PDF, TXT, PNG, JPEG — Max 5 MB) *
            </label>
            <input
              id="doc-file-input"
              type="file"
              accept=".pdf,.txt,.png,.jpg,.jpeg,application/pdf,text/plain,image/png,image/jpeg"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs file:me-3 file:py-2 file:px-3.5 file:rounded file:border-0 file:bg-[#14362D] file:text-white file:font-semibold hover:file:bg-[#1D4D40]"
            />
          </div>

          <div>
            <label
              htmlFor="doc-notes"
              className="block text-xs font-bold text-[#14362D] mb-1"
            >
              Context or Specific Question About This Document
            </label>
            <textarea
              id="doc-notes"
              rows={3}
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              placeholder="e.g. My landlord gave this eviction notice in Lahore, or LESCO added an arrears surcharge..."
              className="w-full rounded bg-[#FAF8F3] border border-[#1E2420]/15 p-3 text-xs"
            />
          </div>

          {/* Explicit Free-Tier Privacy Consent Gate */}
          <label className="flex items-start gap-2.5 rounded bg-[#FAF8F3] border border-[#B08D57]/50 p-3.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={aiConsent}
              onChange={(e) => setAiConsent(e.target.checked)}
              className="mt-0.5 accent-[#14362D]"
            />
            <span className="text-[#1E2420] leading-relaxed">
              <strong>Optional External AI Analysis Consent:</strong> After automatic CNIC, phone, email, and IBAN scrubbing, allow PII-redacted text to be summarized by the configured AI model. (Leave unchecked to run 100% local server-side statutory analysis only.)
            </span>
          </label>

          <Button type="submit" disabled={loading} className="w-full">
            <Upload className="w-4 h-4" />
            <span>{loading ? "Validating & Analyzing..." : "Upload & Analyze Securely"}</span>
          </Button>
        </form>

        {/* Analysis Results & Private Signed Downloads */}
        <div className="lg:col-span-7 space-y-4">
          {docs.length === 0 ? (
            <div className="rounded-md bg-white border border-[#1E2420]/12 p-12 text-center space-y-3">
              <FileCheck2 className="w-10 h-10 text-[#14362D]/40 mx-auto" />
              <h2 className="font-bold text-[#14362D]">
                No Private Documents Uploaded in This Session
              </h2>
              <p className="text-xs text-[#525B54] max-w-md mx-auto">
                Upload a legal notice, tenancy contract, or bill on the left. You can delete all uploaded private files anytime in one click from My Cases & Privacy Management.
              </p>
            </div>
          ) : (
            docs.map((doc) => (
              <article
                key={doc.id}
                className="rounded-md bg-white border border-[#1E2420]/12 p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1E2420]/10">
                  <div>
                    <h2 className="font-bold text-[#14362D] text-base">
                      <bdi>{doc.originalFilename}</bdi>
                    </h2>
                    <p className="text-xs text-[#525B54]">
                      {doc.analysisSummary.documentKind} •{" "}
                      {(doc.sizeBytes / 1024).toFixed(1)} KB • Engine:{" "}
                      {doc.analysisSummary.aiProviderUsed}
                    </p>
                  </div>
                  {doc.signedDownloadUrl && (
                    <a
                      href={doc.signedDownloadUrl}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded bg-[#FAF8F3] border border-[#1E2420]/15 text-xs font-semibold text-[#14362D] hover:border-[#14362D]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Signed Private Download</span>
                    </a>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1D4D40]">
                    Key Findings & Privacy Audit
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#1E2420]">
                    {doc.analysisSummary.keyFindings.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1D4D40] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {doc.analysisSummary.detectedStatutes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {doc.analysisSummary.detectedStatutes.map((st) => (
                      <Badge key={st} variant="punjab">
                        Matched Law: {st}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="rounded bg-[#FAF8F3] p-3.5 space-y-1.5">
                  <h3 className="text-xs font-bold text-[#14362D]">
                    Recommended Practical Next Steps
                  </h3>
                  <ol className="list-decimal ps-4 space-y-1 text-xs text-[#525B54]">
                    {doc.analysisSummary.suggestedNextSteps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
