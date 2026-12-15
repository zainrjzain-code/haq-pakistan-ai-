import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  deleteAllCitizenPrivateData,
  getAdminDashboardSnapshot,
  recordAdminLegalReviewDecision,
  resolveActorIdentity,
  submitUserFeedback,
} from "@/lib/storage/server-store";
import {
  AdminReviewDecisionSchema,
  FeedbackSubmissionSchema,
} from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const actor = await resolveActorIdentity();
  const rl = checkRateLimit(`feedback:${actor.userId}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = FeedbackSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid feedback report." },
      { status: 400 }
    );
  }

  const saved = submitUserFeedback(
    actor.isAuthenticated ? actor.userId : null,
    parsed.data
  );
  return NextResponse.json({ feedback: saved }, { status: 201 });
}

export async function DELETE() {
  const actor = await resolveActorIdentity();
  const summary = deleteAllCitizenPrivateData(actor.userId);
  return NextResponse.json({
    erased: true,
    ...summary,
  });
}

export async function GET() {
  const actor = await resolveActorIdentity();
  const snapshot = getAdminDashboardSnapshot();
  const isStaff = actor.roles.some((r) =>
    ["legal_reviewer", "admin", "super_admin"].includes(r)
  );
  return NextResponse.json({
    actor: {
      email: actor.email,
      isAuthenticated: actor.isAuthenticated,
      isStaff,
      roles: actor.roles,
    },
    snapshot,
  });
}

export async function PATCH(request: NextRequest) {
  const actor = await resolveActorIdentity();
  const isStaff = actor.roles.some((r) =>
    ["legal_reviewer", "admin", "super_admin"].includes(r)
  );

  // Enforce Server-Side RBAC for Legal Publication Approvals!
  if (!isStaff) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only authorized human legal_reviewer / admin accounts may approve or modify legal publication records.",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = AdminReviewDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review payload." },
      { status: 400 }
    );
  }

  const updated = recordAdminLegalReviewDecision({
    actorUserId: actor.userId,
    actorRole: actor.roles.includes("super_admin")
      ? "super_admin"
      : actor.roles.includes("admin")
        ? "admin"
        : "legal_reviewer",
    reviewerDisplayName: actor.email ?? "Verified Human Legal Reviewer",
    sectionId: parsed.data.sectionId,
    decision: parsed.data.decision,
    verificationNotes: parsed.data.verificationNotes,
    sourceUrlChecked: parsed.data.sourceUrlChecked,
  });

  if (!updated) {
    return NextResponse.json({ error: "Target legal section not found." }, { status: 404 });
  }

  return NextResponse.json({ updatedSection: updated });
}
