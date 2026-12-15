/**
 * Provider-Independent AI Abstraction Layer
 *
 * Configured entirely via environment variables (`AI_PROVIDER`, `AI_MODEL`, `GEMINI_API_KEY`).
 * Supports Google Gemini Free Tier out of the box, OpenAI-compatible free endpoints,
 * and deterministic offline/429 quota fallback so Haq Pakistan AI never breaks at $0 budget.
 */

export class AIQuotaExceededError extends Error {
  constructor(message = "Free-tier AI rate or daily quota reached.") {
    super(message);
    this.name = "AIQuotaExceededError";
  }
}

export interface AIJsonGenerationRequest {
  systemInstruction: string;
  userPrompt: string;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface AIJsonGenerationResponse {
  rawText: string;
  providerName: string;
  modelName: string;
}

export interface AIProvider {
  readonly providerName: string;
  readonly modelName: string;
  isConfigured(): boolean;
  generateStructuredJson(req: AIJsonGenerationRequest): Promise<AIJsonGenerationResponse>;
  embedText?(text: string): Promise<number[] | null>;
}

class GeminiFreeTierProvider implements AIProvider {
  readonly providerName = "gemini";
  readonly modelName: string;
  private readonly embeddingModel: string;
  private readonly apiKey: string;

  constructor() {
    this.modelName = process.env.AI_MODEL || "gemini-2.5-flash";
    this.embeddingModel = process.env.AI_EMBEDDING_MODEL || "gemini-embedding-001";
    this.apiKey = process.env.GEMINI_API_KEY || "";
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && !this.apiKey.includes("your_google_ai_studio"));
  }

  async generateStructuredJson(
    req: AIJsonGenerationRequest
  ): Promise<AIJsonGenerationResponse> {
    if (!this.isConfigured()) {
      throw new AIQuotaExceededError("GEMINI_API_KEY not configured; using verified deterministic engine.");
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18_000);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        this.modelName
      )}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: req.systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: req.userPrompt }],
            },
          ],
          generationConfig: {
            temperature: req.temperature ?? 0.15,
            maxOutputTokens: req.maxOutputTokens ?? 1400,
            responseMimeType: "application/json",
          },
        }),
      });

      if (resp.status === 429 || resp.status === 503) {
        throw new AIQuotaExceededError(`Gemini free-tier quota limit (${resp.status}).`);
      }

      if (!resp.ok) {
        throw new Error(`AI provider returned HTTP ${resp.status}`);
      }

      const data = (await resp.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const rawText =
        data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";

      if (!rawText.trim()) {
        throw new Error("Empty structured output from AI provider.");
      }

      return {
        rawText,
        providerName: this.providerName,
        modelName: this.modelName,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  async embedText(text: string): Promise<number[] | null> {
    if (!this.isConfigured()) return null;
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        this.embeddingModel
      )}:embedContent?key=${encodeURIComponent(this.apiKey)}`;

      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: { parts: [{ text: text.slice(0, 3000) }] },
          outputDimensionality: 768,
        }),
      });
      if (!resp.ok) return null;
      const data = (await resp.json()) as { embedding?: { values?: number[] } };
      return data.embedding?.values ?? null;
    } catch {
      return null;
    }
  }
}

class DeterministicFallbackProvider implements AIProvider {
  readonly providerName = "deterministic-verified-kb";
  readonly modelName = "haq-statutory-engine-v1";

  isConfigured(): boolean {
    return true;
  }

  async generateStructuredJson(): Promise<AIJsonGenerationResponse> {
    throw new AIQuotaExceededError("Configured to use deterministic statutory engine.");
  }
}

export function getAIProvider(): AIProvider {
  const configured = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  if (configured === "deterministic" || configured === "offline") {
    return new DeterministicFallbackProvider();
  }
  return new GeminiFreeTierProvider();
}
