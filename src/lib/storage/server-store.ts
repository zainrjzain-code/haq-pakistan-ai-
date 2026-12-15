import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { VERIFIED_LAW_SECTIONS } from "@/data/verified-legal-kb";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CitizenCaseRecord,
  PublicationStatus,
  UserRole,
  VerifiedLawSection,
} from "@/types/legal";

const LOCAL_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_BLOB_DIR = path.join(LOCAL_DIR, "private-blobs");
const STORE_FILE = path.join(LOCAL_DIR, "haq-runtime-store.json");

export interface StoredDocumentMeta {
  id: string;
  userId: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256Hash: string;
  storagePath: string;
  aiConsentGranted: boolean;
  analysisSummary: {
    documentKind: string;
    detectedStatutes: string[];
    detectedDates: string[];
    piiRedactedCount: number;
    keyFindings: string[];
    suggestedNextSteps: string[];
    aiProviderUsed: string;
  };
  createdAt: string;
}

export interface FeedbackEntry {
  id: string;
  userId: string | null;
  targetType: string;
  targetId: string;
  issueType: string;
  details: string;
  status: "open" | "under_review" | "resolved" | "dismissed";
  createdAt: string;
}

export interface AdminAuditEntry {
  id: string;
  actorUserId: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  notes: string;
  sourceUrlChecked?: string;
  createdAt: string;
}

interface RuntimeState {
  cases: CitizenCaseRecord[];
  savedAuthorities: { userId: string; authoritySlug: string; createdAt: string }[];
  documents: StoredDocumentMeta[];
  feedback: FeedbackEntry[];
  sectionStatusOverrides: Record<
    string,
    { status: PublicationStatus; reviewerName: string; lastVerifiedAt: string }
  >;
  auditLogs: AdminAuditEntry[];
}

const DEFAULT_STATE: RuntimeState = {
  cases: [],
  savedAuthorities: [],
  documents: [],
  feedback: [],
  sectionStatusOverrides: {},
  auditLogs: [
    {
      id: "audit-seed-001",
      actorUserId: "system-bootstrap",
      actorRole: "legal_reviewer",
      action: "VERIFY_INITIAL_STATUTES",
      entityType: "legal_sections",
      entityId: "phase1-punjab-federal",
      notes:
        "Initial 10 Federal & Punjab statutory records verified against Pakistan Code and Punjab Laws portals; 1 record held in pending_review queue.",
      sourceUrlChecked: "https://www.pakistancode.gov.pk/",
      createdAt: "2026-12-01T09:00:00Z",
    },
  ],
};

function ensureStore(): RuntimeState {
  try {
    fs.mkdirSync(LOCAL_BLOB_DIR, { recursive: true });
    if (!fs.existsSync(STORE_FILE)) {
      fs.writeFileSync(STORE_FILE, JSON.stringify(DEFAULT_STATE, null, 2), "utf-8");
      return structuredClone(DEFAULT_STATE);
    }
    const raw = fs.readFileSync(STORE_FILE, "utf-8");
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveStore(state: RuntimeState): void {
  try {
    fs.mkdirSync(LOCAL_BLOB_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Ephemeral serverless filesystem fallback
  }
}

function getSigningSecret(): string {
  return (
    process.env.HAQ_SESSION_SIGNING_SECRET ||
    "haq_default_local_hmac_secret_do_not_expose"
  );
}

function signToken(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const idx = token.lastIndexOf(".");
  if (idx <= 0) return null;
  const payload = token.slice(0, idx);
  const expected = signToken(payload);
  if (
    expected.length !== token.length ||
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token))
  ) {
    return null;
  }
  return payload;
}

/**
 * Resolves the active user identity securely:
 * 1. Authenticated Supabase Auth user (`supabase.auth.getUser()`) when signed in.
 * 2. Cryptographically signed HttpOnly citizen workspace cookie (`haq_citizen_sid`)
 *    so ordinary citizens can use basic tools without mandatory signup while remaining
 *    strictly isolated from any other user's records!
 */
export async function resolveActorIdentity(): Promise<{
  userId: string;
  email: string | null;
  isAuthenticated: boolean;
  roles: UserRole[];
}> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const roles: UserRole[] = ["citizen"];
      const initialAdmin = (process.env.HAQ_INITIAL_ADMIN_EMAIL || "").toLowerCase();
      const appRole = (user.app_metadata?.role as UserRole | undefined) ?? undefined;
      if (appRole && !roles.includes(appRole)) roles.push(appRole);
      if (user.email && user.email.toLowerCase() === initialAdmin) {
        roles.push("legal_reviewer", "admin", "super_admin");
      }

      // Also check Supabase user_roles table if migrated
      const { data: dbRoles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      if (Array.isArray(dbRoles)) {
        for (const r of dbRoles) {
          if (r.role && !roles.includes(r.role as UserRole)) {
            roles.push(r.role as UserRole);
          }
        }
      }

      return {
        userId: user.id,
        email: user.email ?? null,
        isAuthenticated: true,
        roles,
      };
    }
  } catch {
    // Fallback to signed HttpOnly session cookie
  }

  const cookieStore = await cookies();
  const existing = cookieStore.get("haq_citizen_sid")?.value;
  if (existing) {
    const verified = verifyToken(existing);
    if (verified) {
      return {
        userId: verified,
        email: null,
        isAuthenticated: false,
        roles: ["citizen"],
      };
    }
  }

  const freshId = `guest_${crypto.randomUUID()}`;
  try {
    cookieStore.set("haq_citizen_sid", signToken(freshId), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  } catch {
    // Read-only RSC context
  }

  return {
    userId: freshId,
    email: null,
    isAuthenticated: false,
    roles: ["citizen"],
  };
}

export function getRuntimeLawSections(includeUnapprovedForStaff = false): VerifiedLawSection[] {
  const state = ensureStore();
  const merged = VERIFIED_LAW_SECTIONS.map((sec) => {
    const ov = state.sectionStatusOverrides[sec.id];
    if (!ov) return sec;
    return {
      ...sec,
      publicationStatus: ov.status,
      reviewerName: ov.reviewerName,
      lastVerifiedAt: ov.lastVerifiedAt,
    };
  });
  return includeUnapprovedForStaff
    ? merged
    : merged.filter((s) => s.publicationStatus === "approved");
}

export function listUserCases(userId: string): CitizenCaseRecord[] {
  const state = ensureStore();
  return state.cases
    .filter((c) => c.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function createUserCase(
  userId: string,
  input: {
    title: string;
    categorySlug: string;
    jurisdictionCode: CitizenCaseRecord["jurisdictionCode"];
    district: string;
    factsSummaryUser: string;
    primaryAuthoritySlug?: string;
    actionSteps: string[];
  }
): CitizenCaseRecord {
  const state = ensureStore();
  const now = new Date().toISOString();
  const record: CitizenCaseRecord = {
    id: crypto.randomUUID(),
    userId,
    title: input.title,
    categorySlug: input.categorySlug,
    jurisdictionCode: input.jurisdictionCode,
    district: input.district,
    status: input.actionSteps.length > 0 ? "action_planned" : "intake",
    factsSummaryUser: input.factsSummaryUser,
    primaryAuthoritySlug: input.primaryAuthoritySlug,
    actions: input.actionSteps.map((step, idx) => ({
      id: crypto.randomUUID(),
      stepOrder: idx + 1,
      title: step,
      isCompleted: false,
    })),
    createdAt: now,
    updatedAt: now,
  };
  state.cases.push(record);
  saveStore(state);
  return record;
}

export function toggleUserCaseAction(
  userId: string,
  caseId: string,
  actionId: string
): CitizenCaseRecord | null {
  const state = ensureStore();
  const target = state.cases.find((c) => c.id === caseId && c.userId === userId);
  if (!target) return null;
  const act = target.actions.find((a) => a.id === actionId);
  if (!act) return null;
  act.isCompleted = !act.isCompleted;
  target.updatedAt = new Date().toISOString();
  saveStore(state);
  return target;
}

export function toggleSavedAuthority(
  userId: string,
  authoritySlug: string
): { saved: boolean; slugs: string[] } {
  const state = ensureStore();
  const idx = state.savedAuthorities.findIndex(
    (s) => s.userId === userId && s.authoritySlug === authoritySlug
  );
  let saved = false;
  if (idx >= 0) {
    state.savedAuthorities.splice(idx, 1);
  } else {
    state.savedAuthorities.push({
      userId,
      authoritySlug,
      createdAt: new Date().toISOString(),
    });
    saved = true;
  }
  saveStore(state);
  return {
    saved,
    slugs: state.savedAuthorities
      .filter((s) => s.userId === userId)
      .map((s) => s.authoritySlug),
  };
}

export function getUserSavedAuthorities(userId: string): string[] {
  const state = ensureStore();
  return state.savedAuthorities
    .filter((s) => s.userId === userId)
    .map((s) => s.authoritySlug);
}

export function storePrivateDocument(
  userId: string,
  fileBuffer: Buffer,
  meta: Omit<StoredDocumentMeta, "id" | "userId" | "storagePath" | "createdAt">
): StoredDocumentMeta {
  const state = ensureStore();
  const id = crypto.randomUUID();
  const safeExt =
    meta.mimeType === "application/pdf"
      ? "pdf"
      : meta.mimeType === "image/png"
        ? "png"
        : meta.mimeType === "image/jpeg"
          ? "jpg"
          : "txt";
  const relPath = `${userId}_${id}.${safeExt}`;
  fs.mkdirSync(LOCAL_BLOB_DIR, { recursive: true });
  fs.writeFileSync(path.join(LOCAL_BLOB_DIR, relPath), fileBuffer);

  const entry: StoredDocumentMeta = {
    ...meta,
    id,
    userId,
    storagePath: relPath,
    createdAt: new Date().toISOString(),
  };
  state.documents.push(entry);
  saveStore(state);
  return entry;
}

export function listUserDocuments(userId: string): StoredDocumentMeta[] {
  const state = ensureStore();
  return state.documents
    .filter((d) => d.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createSignedDocumentDownloadToken(
  userId: string,
  docId: string,
  ttlSeconds = 180
): string | null {
  const state = ensureStore();
  const doc = state.documents.find((d) => d.id === docId && d.userId === userId);
  if (!doc) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  return signToken(`${userId}:${docId}:${expiresAt}`);
}

export function verifySignedDocumentDownloadToken(token: string): {
  doc: StoredDocumentMeta;
  buffer: Buffer;
} | null {
  const payload = verifyToken(token);
  if (!payload) return null;
  const [userId, docId, expStr] = payload.split(":");
  const exp = Number(expStr);
  if (!userId || !docId || !Number.isFinite(exp) || Math.floor(Date.now() / 1000) > exp) {
    return null;
  }
  const state = ensureStore();
  const doc = state.documents.find((d) => d.id === docId && d.userId === userId);
  if (!doc) return null;
  const fullPath = path.join(LOCAL_BLOB_DIR, path.basename(doc.storagePath));
  if (!fs.existsSync(fullPath)) return null;
  return { doc, buffer: fs.readFileSync(fullPath) };
}

export function deleteAllCitizenPrivateData(userId: string): {
  deletedCases: number;
  deletedDocuments: number;
  deletedSavedAuthorities: number;
} {
  const state = ensureStore();
  const userDocs = state.documents.filter((d) => d.userId === userId);
  for (const doc of userDocs) {
    const fullPath = path.join(LOCAL_BLOB_DIR, path.basename(doc.storagePath));
    try {
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    } catch {
      // Ignore missing blob
    }
  }

  const prevCases = state.cases.length;
  const prevDocs = state.documents.length;
  const prevAuth = state.savedAuthorities.length;

  state.cases = state.cases.filter((c) => c.userId !== userId);
  state.documents = state.documents.filter((d) => d.userId !== userId);
  state.savedAuthorities = state.savedAuthorities.filter((s) => s.userId !== userId);
  saveStore(state);

  return {
    deletedCases: prevCases - state.cases.length,
    deletedDocuments: prevDocs - state.documents.length,
    deletedSavedAuthorities: prevAuth - state.savedAuthorities.length,
  };
}

export function submitUserFeedback(
  userId: string | null,
  input: {
    targetType: string;
    targetId: string;
    issueType: string;
    details: string;
  }
): FeedbackEntry {
  const state = ensureStore();
  const entry: FeedbackEntry = {
    id: crypto.randomUUID(),
    userId,
    targetType: input.targetType,
    targetId: input.targetId,
    issueType: input.issueType,
    details: input.details,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  state.feedback.unshift(entry);
  saveStore(state);
  return entry;
}

export function getAdminDashboardSnapshot() {
  const state = ensureStore();
  const sections = getRuntimeLawSections(true);
  const sixMonthsAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString();
  const outdatedAlerts = sections.filter((s) => s.lastVerifiedAt < sixMonthsAgo);

  return {
    sections,
    outdatedAlerts,
    feedback: state.feedback,
    auditLogs: state.auditLogs,
  };
}

export function recordAdminLegalReviewDecision(params: {
  actorUserId: string;
  actorRole: UserRole;
  reviewerDisplayName: string;
  sectionId: string;
  decision: "approved" | "changes_requested" | "archived";
  verificationNotes: string;
  sourceUrlChecked: string;
}): VerifiedLawSection | null {
  const state = ensureStore();
  const exists = VERIFIED_LAW_SECTIONS.find((s) => s.id === params.sectionId);
  if (!exists) return null;

  const newStatus: PublicationStatus =
    params.decision === "approved"
      ? "approved"
      : params.decision === "archived"
        ? "archived"
        : "pending_review";

  const now = new Date().toISOString();
  state.sectionStatusOverrides[params.sectionId] = {
    status: newStatus,
    reviewerName: params.reviewerDisplayName,
    lastVerifiedAt: now,
  };

  state.auditLogs.unshift({
    id: crypto.randomUUID(),
    actorUserId: params.actorUserId,
    actorRole: params.actorRole,
    action: `CONTENT_REVIEW_${params.decision.toUpperCase()}`,
    entityType: "legal_sections",
    entityId: params.sectionId,
    notes: params.verificationNotes,
    sourceUrlChecked: params.sourceUrlChecked,
    createdAt: now,
  });

  saveStore(state);
  return getRuntimeLawSections(true).find((s) => s.id === params.sectionId) ?? null;
}
