import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { analyzeUploadedLegalDocument } from "@/lib/documents/analyzer";
import {
  checkRateLimit,
  MAX_UPLOAD_BYTES,
  verifyUploadedFileSignature,
} from "@/lib/security/rate-limit";
import {
  createSignedDocumentDownloadToken,
  listUserDocuments,
  resolveActorIdentity,
  storePrivateDocument,
} from "@/lib/storage/server-store";

export async function GET() {
  const actor = await resolveActorIdentity();
  const docs = listUserDocuments(actor.userId).map((d) => ({
    ...d,
    signedDownloadUrl: `/api/documents/${d.id}/download?token=${encodeURIComponent(
      createSignedDocumentDownloadToken(actor.userId, d.id, 300) ?? ""
    )}`,
  }));
  return NextResponse.json({ documents: docs });
}

export async function POST(request: NextRequest) {
  const actor = await resolveActorIdentity();
  const rl = checkRateLimit(`doc-upload:${actor.userId}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit exceeded. Please wait a minute." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data upload." }, { status: 400 });
  }

  const file = formData.get("file");
  const userNotes = String(formData.get("userNotes") ?? "").slice(0, 2500);
  const aiConsentGranted = formData.get("aiConsent") === "true";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please attach a valid PDF, PNG, JPEG, or TXT document." }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 5 MB security & free-tier storage cap." },
      { status: 413 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const uint8 = new Uint8Array(arrayBuffer);
  const sigCheck = verifyUploadedFileSignature(uint8, file.type);

  if (!sigCheck.valid || !sigCheck.verifiedMime) {
    return NextResponse.json(
      { error: sigCheck.reason ?? "Unsupported or tampered file format." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(uint8);
  const sha256Hash = crypto.createHash("sha256").update(buffer).digest("hex");
  const safeFilename = file.name.replace(/[^a-zA-Z0-9._-\s]/g, "_").slice(0, 120) || "document";

  const analysisSummary = await analyzeUploadedLegalDocument({
    buffer,
    mimeType: sigCheck.verifiedMime,
    filename: safeFilename,
    userNotes,
    aiConsentGranted,
  });

  const saved = storePrivateDocument(actor.userId, buffer, {
    originalFilename: safeFilename,
    mimeType: sigCheck.verifiedMime,
    sizeBytes: buffer.byteLength,
    sha256Hash,
    aiConsentGranted,
    analysisSummary,
  });

  const token = createSignedDocumentDownloadToken(actor.userId, saved.id, 300);

  return NextResponse.json({
    document: {
      ...saved,
      signedDownloadUrl: token
        ? `/api/documents/${saved.id}/download?token=${encodeURIComponent(token)}`
        : null,
    },
  });
}
