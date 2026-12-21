import { v2 as cloudinary } from "cloudinary";

function ensureCloudinaryConfigured(): boolean {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return false;
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  return true;
}

ensureCloudinaryConfigured();

export interface CloudinaryVideoInfo {
  publicId: string;
  deliveryType: "upload" | "private" | "authenticated";
}

export interface CloudinaryDeleteResult {
  deleted: boolean;
  status: "ok" | "not_found" | "skipped" | "error";
  publicId?: string | null;
  error?: string;
}

const CLOUDINARY_VIDEO_REGEX = /\/video\/(upload|private|authenticated)\//;

/**
 * Extracts the Cloudinary `public_id` (including folder) and delivery type
 * from a Cloudinary video URL. Returns null for non-Cloudinary or malformed URLs.
 */
export function parseCloudinaryVideoUrl(
  videoUrl: string,
): CloudinaryVideoInfo | null {
  if (!videoUrl) return null;

  const match = CLOUDINARY_VIDEO_REGEX.exec(videoUrl);
  if (!match) return null;

  const deliveryType = match[1] as CloudinaryVideoInfo["deliveryType"];
  const afterMarker = videoUrl.slice(match.index + match[0].length);
  if (!afterMarker) return null;

  const cleanPath = afterMarker.split(/[?#]/)[0];
  const segments = cleanPath.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const versionIndex = segments.findIndex((seg) => /^v\d+$/.test(seg));
  let publicIdSegments: string[];

  if (versionIndex !== -1 && versionIndex + 1 < segments.length) {
    publicIdSegments = segments.slice(versionIndex + 1);
  } else {
    // Skip leading transformation segments (e.g. "c_limit,w_720,q_auto:good")
    let startIdx = 0;
    while (
      startIdx < segments.length - 1 &&
      (segments[startIdx].includes(",") ||
        /^[a-z]{1,3}_/.test(segments[startIdx]))
    ) {
      startIdx++;
    }
    publicIdSegments = segments.slice(startIdx);
  }

  if (publicIdSegments.length === 0) return null;

  const lastIndex = publicIdSegments.length - 1;
  publicIdSegments[lastIndex] = publicIdSegments[lastIndex].replace(
    /\.[^/.]+$/,
    "",
  );

  const publicId = decodeURIComponent(publicIdSegments.join("/"));
  if (!publicId) return null;

  return { publicId, deliveryType };
}

export function extractCloudinaryVideoPublicId(videoUrl: string): string | null {
  return parseCloudinaryVideoUrl(videoUrl)?.publicId ?? null;
}

/**
 * Deletes a video asset from Cloudinary and invalidates its CDN cache.
 */
export async function deleteCloudinaryVideo(
  videoUrl: string,
): Promise<CloudinaryDeleteResult> {
  if (!ensureCloudinaryConfigured()) {
    console.warn(
      "Cloudinary credentials are missing; skipping video deletion.",
    );
    return { deleted: false, status: "skipped", error: "Missing credentials" };
  }

  const parsed = parseCloudinaryVideoUrl(videoUrl);
  if (!parsed) {
    return { deleted: false, status: "skipped", publicId: null };
  }

  const { publicId, deliveryType } = parsed;

  try {
    const result = (await cloudinary.uploader.destroy(publicId, {
      resource_type: "video",
      type: deliveryType,
      invalidate: true,
    })) as { result?: string };

    if (result?.result === "ok") {
      return { deleted: true, status: "ok", publicId };
    }

    if (result?.result === "not found") {
      return { deleted: true, status: "not_found", publicId };
    }

    console.warn(
      `Unexpected Cloudinary destroy result for "${publicId}":`,
      result,
    );
    return {
      deleted: false,
      status: "error",
      publicId,
      error: result?.result || "Unexpected response from Cloudinary",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to delete Cloudinary video "${publicId}":`, message);
    return { deleted: false, status: "error", publicId, error: message };
  }
}

export { cloudinary };
