import { NextResponse, type NextRequest } from "next/server";
import { runHaqLegalGuidancePipeline } from "@/lib/ai/rag-engine";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { resolveActorIdentity } from "@/lib/storage/server-store";
import { AskHaqRequestSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const actor = await resolveActorIdentity();
  const rl = checkRateLimit(`chat:${actor.userId}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit reached. Please wait ${rl.retryAfterSeconds}s before sending another query.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = AskHaqRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = await runHaqLegalGuidancePipeline({
    message: parsed.data.message,
    language: parsed.data.language,
    province: parsed.data.province,
    district: parsed.data.district,
    history: parsed.data.history,
  });

  return NextResponse.json({
    guidance: result.guidance,
    privacyMeta: {
      piiRedactedCount: result.piiRedactedCount,
      promptInjectionBlocked: result.promptInjectionBlocked,
    },
  });
}
