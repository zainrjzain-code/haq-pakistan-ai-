import { NextResponse, type NextRequest } from "next/server";
import { generateStructuredComplaintDocument } from "@/lib/documents/complaint-templates";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { resolveActorIdentity } from "@/lib/storage/server-store";
import { ComplaintGenerateSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const actor = await resolveActorIdentity();
  const rl = checkRateLimit(`complaint:${actor.userId}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many document generation requests. Please retry shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = ComplaintGenerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please complete required fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const generated = generateStructuredComplaintDocument(parsed.data);
  return NextResponse.json(generated);
}
