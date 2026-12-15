import { NextResponse, type NextRequest } from "next/server";
import {
  resolveActorIdentity,
  verifySignedDocumentDownloadToken,
} from "@/lib/storage/server-store";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await resolveActorIdentity();
  const token = request.nextUrl.searchParams.get("token") ?? "";
  const verified = verifySignedDocumentDownloadToken(token);

  if (!verified || verified.doc.id !== id || verified.doc.userId !== actor.userId) {
    return NextResponse.json(
      { error: "Unauthorized or expired signed document download URL." },
      { status: 403 }
    );
  }

  return new NextResponse(new Uint8Array(verified.buffer), {
    status: 200,
    headers: {
      "Content-Type": verified.doc.mimeType,
      "Content-Disposition": `attachment; filename="${verified.doc.originalFilename}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
