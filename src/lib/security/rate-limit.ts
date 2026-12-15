/**
 * Sliding-Window Server Rate Limiter & File Magic-Byte Validator
 */

interface BucketEntry {
  timestamps: number[];
}

const store = new Map<string, BucketEntry>();

export function checkRateLimit(
  key: string,
  maxRequests = Number(process.env.HAQ_RATE_LIMIT_RPM || 20),
  windowMs = 60_000
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = store.get(key) ?? { timestamps: [] };
  const active = existing.timestamps.filter((t) => t > cutoff);

  if (active.length >= maxRequests) {
    const oldest = active[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, { timestamps: active });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  active.push(now);
  store.set(key, { timestamps: active });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSeconds: 0,
  };
}

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB hard cap for 1 GB Supabase Free Tier

export function verifyUploadedFileSignature(
  buffer: Uint8Array,
  declaredMime: string
): { valid: boolean; verifiedMime?: string; reason?: string } {
  if (buffer.byteLength === 0) {
    return { valid: false, reason: "Uploaded file is empty." };
  }
  if (buffer.byteLength > MAX_UPLOAD_BYTES) {
    return { valid: false, reason: "File exceeds maximum 5 MB security limit." };
  }

  // PDF: %PDF- (25 50 44 46 2D)
  const isPdf =
    buffer.byteLength >= 5 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer.byteLength >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;

  // JPEG: FF D8 FF
  const isJpeg =
    buffer.byteLength >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  if (declaredMime === "application/pdf" && isPdf) {
    return { valid: true, verifiedMime: "application/pdf" };
  }
  if (declaredMime === "image/png" && isPng) {
    return { valid: true, verifiedMime: "image/png" };
  }
  if (declaredMime === "image/jpeg" && isJpeg) {
    return { valid: true, verifiedMime: "image/jpeg" };
  }
  if (declaredMime === "text/plain" && !isPdf && !isPng && !isJpeg) {
    // Reject binary NUL bytes disguised as plain text
    const sample = buffer.subarray(0, Math.min(buffer.byteLength, 2048));
    if (sample.includes(0x00)) {
      return { valid: false, reason: "Binary content rejected for text/plain upload." };
    }
    return { valid: true, verifiedMime: "text/plain" };
  }

  return {
    valid: false,
    reason: "File signature does not match allowed types (PDF, PNG, JPEG, or UTF-8 TXT).",
  };
}
