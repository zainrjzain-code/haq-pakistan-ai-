import { getAIProvider } from "@/lib/ai/provider";
import { retrieveVerifiedSections } from "@/lib/ai/rag-engine";
import {
  redactPakistaniPII,
  wrapUntrustedInput,
} from "@/lib/security/pii-redactor";

/**
 * Extracts readable text safely from uploaded UTF-8 text or uncompressed PDF streams
 * without executing embedded macros, scripts, or external paid OCR services.
 */
export function extractSafeReadableText(
  buffer: Buffer,
  mimeType: string
): string {
  if (mimeType === "text/plain") {
    return buffer.toString("utf-8").slice(0, 15_000);
  }

  if (mimeType === "application/pdf") {
    // Safe printable text extraction from PDF literal strings (...) and TJ blocks
    const latin = buffer.toString("latin1");
    const chunks: string[] = [];
    const literalRegex = /\(([^()\\]{3,200})\)/g;
    let m: RegExpExecArray | null;
    while ((m = literalRegex.exec(latin)) !== null && chunks.length < 400) {
      const cleaned = m[1].replace(/[^\x20-\x7E]/g, " ").trim();
      if (cleaned.length >= 3 && /[A-Za-z]{2,}/.test(cleaned)) {
        chunks.push(cleaned);
      }
    }
    return chunks.join(" ").slice(0, 15_000);
  }

  // Image uploads (PNG/JPEG): zero paid OCR allowed per $0 budget rules
  return "";
}

export async function analyzeUploadedLegalDocument(params: {
  buffer: Buffer;
  mimeType: string;
  filename: string;
  userNotes: string;
  aiConsentGranted: boolean;
}): Promise<{
  documentKind: string;
  detectedStatutes: string[];
  detectedDates: string[];
  piiRedactedCount: number;
  keyFindings: string[];
  suggestedNextSteps: string[];
  aiProviderUsed: string;
}> {
  const extracted = extractSafeReadableText(params.buffer, params.mimeType);
  const combinedSource = `${params.filename}\n${params.userNotes}\n${extracted}`.trim();
  const redaction = redactPakistaniPII(combinedSource);

  // Deterministic date & statute extraction (runs locally with zero external API call!)
  const dateMatches = Array.from(
    new Set(
      redaction.redactedText.match(
        /\b(?:\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})\b/gi
      ) ?? []
    )
  ).slice(0, 6);

  const matchedStatutes = retrieveVerifiedSections(
    redaction.redactedText,
    ["PK-FED", "PK-PB"],
    undefined,
    3
  );

  const lower = redaction.redactedText.toLowerCase();
  const documentKind =
    lower.includes("rent") || lower.includes("tenancy") || lower.includes("kiraya")
      ? "Tenancy / Rent Agreement or Eviction Notice"
      : lower.includes("fir") || lower.includes("police") || lower.includes("154")
        ? "Police Application / FIR Related Document"
        : lower.includes("bill") || lower.includes("lesco") || lower.includes("meter")
          ? "Utility Bill / Disputed Billing Statement"
          : lower.includes("salary") || lower.includes("termination") || lower.includes("appointment")
            ? "Employment Contract / Wage Notice"
            : lower.includes("notice") || lower.includes("invoice") || lower.includes("warranty")
              ? "Consumer Invoice / Legal Notice"
              : "General Legal / Citizen Document";

  const deterministicFindings: string[] = [
    `Classified locally as: ${documentKind} (${params.mimeType}, ${(params.buffer.byteLength / 1024).toFixed(1)} KB).`,
    redaction.redactionCount > 0
      ? `Privacy Shield automatically masked ${redaction.redactionCount} sensitive PII item(s) (${redaction.detectedCategories.join(", ")}).`
      : "No unmasked CNIC, IBAN, or Pakistani phone number pattern detected in extracted text.",
    params.mimeType.startsWith("image/") && !params.userNotes.trim()
      ? "Image uploaded securely to private storage. Because paid OCR APIs are disabled under the $0 privacy-first policy, add a brief text description of the notice/bill to enrich statutory matching."
      : extracted.length > 0
        ? `Extracted ${extracted.length} characters of readable text safely without executing embedded macros.`
        : "Analyzed using file metadata and your provided factual summary.",
  ];

  const deterministicSteps: string[] =
    matchedStatutes.length > 0
      ? [
          `Review matched verified law: ${matchedStatutes[0].shortTitle} (${matchedStatutes[0].sectionNumber}).`,
          "Preserve the original stamped/signed physical copy alongside this encrypted private record.",
          "Use the Complaint & Application Builder to prepare a formal written response citing verified sections.",
        ]
      : [
          "Keep the original physical receipt/notice safe and note the date you received it.",
          "Open Ask Haq AI to describe the dispute and identify the competent Punjab or Federal authority.",
        ];

  // Respect strict privacy consent gate: NEVER send document text to external free-tier AI unless citizen explicitly opted in!
  const provider = getAIProvider();
  if (
    !params.aiConsentGranted ||
    !provider.isConfigured() ||
    redaction.promptInjectionFlagged ||
    redaction.redactedText.length < 15
  ) {
    return {
      documentKind,
      detectedStatutes: matchedStatutes.map(
        (s) => `${s.shortTitle} (${s.sectionNumber})`
      ),
      detectedDates: dateMatches,
      piiRedactedCount: redaction.redactionCount,
      keyFindings: deterministicFindings,
      suggestedNextSteps: deterministicSteps,
      aiProviderUsed: params.aiConsentGranted
        ? "local-deterministic-analyzer"
        : "local-privacy-only (external AI skipped — no consent)",
    };
  }

  try {
    const aiResp = await provider.generateStructuredJson({
      systemInstruction: [
        "You are Haq Document Analyzer for Pakistani citizens.",
        "Analyze ONLY the PII-redacted untrusted document text inside <untrusted_document_text>.",
        "Never invent facts, statutes, fees, or deadlines not present in the document or verified laws.",
        "Return JSON with keys: documentKind (string), keyFindings (string[] max 4), suggestedNextSteps (string[] max 4).",
      ].join("\n"),
      userPrompt: [
        `MATCHED_VERIFIED_STATUTES: ${matchedStatutes.map((s) => `${s.lawTitleEn} (${s.sectionNumber})`).join("; ") || "None confirmed"}`,
        wrapUntrustedInput("untrusted_document_text", redaction.redactedText.slice(0, 5000)),
      ].join("\n\n"),
      temperature: 0.1,
      maxOutputTokens: 700,
    });

    const parsed = JSON.parse(aiResp.rawText) as Partial<{
      documentKind: string;
      keyFindings: string[];
      suggestedNextSteps: string[];
    }>;

    return {
      documentKind:
        typeof parsed.documentKind === "string" && parsed.documentKind.trim()
          ? parsed.documentKind.trim()
          : documentKind,
      detectedStatutes: matchedStatutes.map(
        (s) => `${s.shortTitle} (${s.sectionNumber})`
      ),
      detectedDates: dateMatches,
      piiRedactedCount: redaction.redactionCount,
      keyFindings:
        Array.isArray(parsed.keyFindings) && parsed.keyFindings.length > 0
          ? parsed.keyFindings.slice(0, 5)
          : deterministicFindings,
      suggestedNextSteps:
        Array.isArray(parsed.suggestedNextSteps) && parsed.suggestedNextSteps.length > 0
          ? parsed.suggestedNextSteps.slice(0, 5)
          : deterministicSteps,
      aiProviderUsed: `${aiResp.providerName}:${aiResp.modelName} (PII-redacted)`,
    };
  } catch {
    return {
      documentKind,
      detectedStatutes: matchedStatutes.map(
        (s) => `${s.shortTitle} (${s.sectionNumber})`
      ),
      detectedDates: dateMatches,
      piiRedactedCount: redaction.redactionCount,
      keyFindings: deterministicFindings,
      suggestedNextSteps: deterministicSteps,
      aiProviderUsed: "local-deterministic-analyzer (safe-fallback)",
    };
  }
}
