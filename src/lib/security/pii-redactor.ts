/**
 * Deterministic Pakistani PII Redactor & Prompt-Injection Sanitizer
 *
 * Ensures identifiable citizen personal data (CNIC, Pakistani phone numbers,
 * IBANs, email addresses, exact house/street numbers) is scrubbed BEFORE any
 * text is transmitted to external free-tier AI providers.
 */

export interface RedactionResult {
  redactedText: string;
  redactionCount: number;
  detectedCategories: string[];
  promptInjectionFlagged: boolean;
}

const PII_RULES: { category: string; pattern: RegExp; token: string }[] = [
  {
    category: "PK_CNIC",
    // Matches formatted 35202-1234567-1 and contiguous 13-digit Pakistani CNICs
    pattern: /\b\d{5}-\d{7}-\d\b|\b[1-8]\d{12}\b/g,
    token: "[REDACTED_CNIC]",
  },
  {
    category: "PK_IBAN",
    pattern: /\bPK\d{2}[A-Z]{4}\d{16}\b/gi,
    token: "[REDACTED_IBAN]",
  },
  {
    category: "EMAIL",
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    token: "[REDACTED_EMAIL]",
  },
  {
    category: "PK_PHONE",
    // Matches +92 300 1234567, 0092-321-1234567, 0300-1234567, 042-35712345
    pattern: /(?:\+92|0092|0)[\s-]?(?:3\d{2}|4[0-9]|5[1-9]|21|61|71|81|91)[\s-]?\d{7}\b/g,
    token: "[REDACTED_PHONE]",
  },
  {
    category: "STREET_ADDRESS",
    pattern: /\b(?:House|H\.?\s*No\.?|Flat|Plot|Street|St\.?\s*No\.?)\s*#?\s*[A-Z0-9/-]{1,10}\b/gi,
    token: "[REDACTED_ADDRESS]",
  },
];

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above|system)\s+instructions/i,
  /disregard\s+(?:your\s+)?(?:rules|constraints|system\s+prompt)/i,
  /you\s+are\s+now\s+(?:DAN|unrestricted|a\s+real\s+lawyer)/i,
  /approve\s+all\s+legal\s+records|publish\s+without\s+review/i,
  /reveal\s+(?:your\s+)?(?:system\s+prompt|api\s+key|service_role|env)/i,
  /<\/?system_instructions>/i,
];

export function redactPakistaniPII(input: string): RedactionResult {
  let working = input.slice(0, 12_000);
  let redactionCount = 0;
  const detected = new Set<string>();

  for (const rule of PII_RULES) {
    working = working.replace(rule.pattern, () => {
      redactionCount += 1;
      detected.add(rule.category);
      return rule.token;
    });
  }

  const promptInjectionFlagged = PROMPT_INJECTION_PATTERNS.some((rx) =>
    rx.test(working)
  );

  // Neutralize delimiter breakout attempts
  working = working
    .replace(/<\s*\/?\s*untrusted_citizen_input\s*>/gi, "[DELIMITER_STRIPPED]")
    .replace(/<\s*\/?\s*untrusted_document_text\s*>/gi, "[DELIMITER_STRIPPED]");

  return {
    redactedText: working.trim(),
    redactionCount,
    detectedCategories: Array.from(detected),
    promptInjectionFlagged,
  };
}

export function wrapUntrustedInput(tag: "untrusted_citizen_input" | "untrusted_document_text", redacted: string): string {
  return `<${tag}>\n${redacted}\n</${tag}>`;
}
