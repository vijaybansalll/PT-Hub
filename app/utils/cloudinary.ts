import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const CLOUDINARY_VIDEO_UPLOAD = "/video/upload/";

/**
 * Extracts the Cloudinary `public_id` (including folder) from a video URL.
 * Returns null for non-Cloudinary or malformed URLs.
 */
export function extractCloudinaryVideoPublicId(videoUrl: string): string | null {
  if (!videoUrl || !videoUrl.includes(CLOUDINARY_VIDEO_UPLOAD)) {
    return null;
  }

  const afterUpload = videoUrl.split(CLOUDINARY_VIDEO_UPLOAD)[1];
  if (!afterUpload) return null;

  const cleanPath = afterUpload.split(/[?#]/)[0];
  const segments = cleanPath.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const versionIndex = segments.findIndex((seg) => /^v\d+$/.test(seg));
  let publicIdSegments: string[];

  if (versionIndex !== -1 && versionIndex + 1 < segments.length) {
    publicIdSegments = segments.slice(versionIndex + 1);
  } else {
    // Skip any leading transformation segments (e.g. "c_limit,w_720,q_auto:good")
    let startIdx = 0;
    while (
      startIdx < segments.length - 1 &&
      (segments[startIdx].includes(",") || /^[a-z]{1,3}_/.test(segments[startIdx]))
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
  return publicId || null;
}

/**
 * Deletes a video asset from Cloudinary and invalidates its CDN cache.
 */
export async function deleteCloudinaryVideo(videoUrl: string): Promise<void> {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return;
  }

  const publicId = extractCloudinaryVideoPublicId(videoUrl);
  if (!publicId) return;

  try {
    const result = (await cloudinary.uploader.destroy(publicId, {
      resource_type: "video",
      invalidate: true,
    })) as { result?: string };

    if (result?.result && result.result !== "ok" && result.result !== "not found") {
      console.warn(
        `Unexpected Cloudinary destroy result for "${publicId}":`,
        result,
      );
    }
  } catch (error) {
    console.error(`Failed to delete Cloudinary video "${publicId}":`, error);
  }
}

export { cloudinary };
