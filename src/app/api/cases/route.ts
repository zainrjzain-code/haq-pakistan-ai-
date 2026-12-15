import { NextResponse, type NextRequest } from "next/server";
import {
  createUserCase,
  getUserSavedAuthorities,
  listUserCases,
  resolveActorIdentity,
  toggleSavedAuthority,
  toggleUserCaseAction,
} from "@/lib/storage/server-store";
import { SaveCaseSchema } from "@/lib/validation/schemas";

export async function GET() {
  const actor = await resolveActorIdentity();
  return NextResponse.json({
    actor: {
      isAuthenticated: actor.isAuthenticated,
      email: actor.email,
      roles: actor.roles,
    },
    cases: listUserCases(actor.userId),
    savedAuthoritySlugs: getUserSavedAuthorities(actor.userId),
  });
}

export async function POST(request: NextRequest) {
  const actor = await resolveActorIdentity();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = SaveCaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid case fields." },
      { status: 400 }
    );
  }

  const created = createUserCase(actor.userId, parsed.data);
  return NextResponse.json({ caseRecord: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const actor = await resolveActorIdentity();
  let body: { kind?: string; caseId?: string; actionId?: string; authoritySlug?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (body.kind === "toggle_authority" && body.authoritySlug) {
    const res = toggleSavedAuthority(actor.userId, body.authoritySlug);
    return NextResponse.json(res);
  }

  if (body.caseId && body.actionId) {
    const updated = toggleUserCaseAction(actor.userId, body.caseId, body.actionId);
    if (!updated) {
      return NextResponse.json({ error: "Case not found or access denied." }, { status: 404 });
    }
    return NextResponse.json({ caseRecord: updated });
  }

  return NextResponse.json({ error: "Unsupported update action." }, { status: 400 });
}
