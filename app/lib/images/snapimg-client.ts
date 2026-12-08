const SNAPIMG_COMPRESS_URL = "https://test-snapimg.vercel.app/api/v1/compress";
const MAX_SNAPIMG_BYTES = 4 * 1024 * 1024; // 4 MB limit

export async function getEffectiveSnapImgApiKey(): Promise<string> {
  if (typeof window !== "undefined") {
    return "";
  }

  const envKey = process.env.SNAPIMG_API_KEY;
  if (envKey && envKey.trim()) {
    return envKey.trim();
  }

  try {
    const { getEnvironmentVariablesFromSanity } = await import("../../sanity/env-sync");
    const envVars = await getEnvironmentVariablesFromSanity();
    if (envVars?.snapimgApiKey) {
      process.env.SNAPIMG_API_KEY = envVars.snapimgApiKey;
      return envVars.snapimgApiKey;
    }
  } catch {}

  return "";
}

export interface OptimizedImageResult {
  buffer: Buffer;
  filename: string;
  contentType: string;
  optimized: boolean;
  originalBytes: number;
  compressedBytes: number;
}

function toWebpFilename(filename: string): string {
  const base = (filename || "featured-image").replace(/\.[^.]+$/, "");
  return `${base || "featured-image"}.webp`;
}

/**
 * Compresses and converts an image buffer to WebP using the SnapIMG API.
 * Gracefully falls back to the original buffer if the key is missing or the API fails.
 */
export async function optimizeImageToWebp(
  inputBuffer: Buffer,
  filename = "featured-image.jpg",
  contentType = "image/jpeg",
  options?: { quality?: number }
): Promise<OptimizedImageResult> {
  const originalBytes = inputBuffer.length;

  try {
    if (originalBytes === 0) {
      throw new Error("Empty image buffer");
    }

    if (originalBytes > MAX_SNAPIMG_BYTES) {
      console.warn(`[SnapIMG] Skipping compression (${(originalBytes / 1024 / 1024).toFixed(2)} MB exceeds 4 MB limit)`);
      return {
        buffer: inputBuffer,
        filename,
        contentType,
        optimized: false,
        originalBytes,
        compressedBytes: originalBytes,
      };
    }

    const apiKey = await getEffectiveSnapImgApiKey();
    if (!apiKey) {
      return {
        buffer: inputBuffer,
        filename,
        contentType,
        optimized: false,
        originalBytes,
        compressedBytes: originalBytes,
      };
    }

    const form = new FormData();
    const blob = new Blob([new Uint8Array(inputBuffer)], { type: contentType || "image/jpeg" });
    form.append("image", blob, filename);
    form.append("quality", String(options?.quality ?? 80));
    form.append("format", "webp");

    const res = await fetch(SNAPIMG_COMPRESS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: form,
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`SnapIMG HTTP ${res.status}: ${errText.slice(0, 150)}`);
    }

    const webpArrayBuffer = await res.arrayBuffer();
    const webpBuffer = Buffer.from(webpArrayBuffer);
    if (webpBuffer.length === 0) {
      throw new Error("SnapIMG returned empty WebP buffer");
    }

    const webpFilename = toWebpFilename(filename);
    const savedPct = Math.round(((originalBytes - webpBuffer.length) / originalBytes) * 100);
    console.log(
      `[SnapIMG] Compressed & converted "${filename}" -> "${webpFilename}" (${(originalBytes / 1024).toFixed(1)} KB -> ${(webpBuffer.length / 1024).toFixed(1)} KB, ${savedPct}% saved)`
    );

    return {
      buffer: webpBuffer,
      filename: webpFilename,
      contentType: "image/webp",
      optimized: true,
      originalBytes,
      compressedBytes: webpBuffer.length,
    };
  } catch (err: any) {
    console.warn(`[SnapIMG] Compression fallback to original image: ${err?.message || err}`);
    return {
      buffer: inputBuffer,
      filename,
      contentType,
      optimized: false,
      originalBytes,
      compressedBytes: originalBytes,
    };
  }
}
