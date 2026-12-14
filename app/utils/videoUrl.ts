const CLOUDINARY_VIDEO_SEGMENT = "/video/upload/";

/**
 * Converts a Cloudinary video URL into a lightweight, auto-formatted poster
 * image URL so product grids never initialize dozens of video decoders.
 */
export function getVideoThumbnailUrl(videoUrl: string): string | null {
  if (!videoUrl || !videoUrl.includes(CLOUDINARY_VIDEO_SEGMENT)) {
    return null;
  }

  const [prefix, rest] = videoUrl.split(CLOUDINARY_VIDEO_SEGMENT);
  if (!rest) return null;

  const cleanRest = rest.split("#")[0];
  const jpgRest = cleanRest.replace(/\.(mp4|webm|mov|avi|mkv)(\?.*)?$/i, ".jpg$2");

  // Avoid duplicating transforms if already present
  const hasVersionFirst = /^v\d+\//.test(jpgRest);
  const transformedRest = hasVersionFirst
    ? `so_0.2,f_auto,q_auto,w_480,c_limit/${jpgRest}`
    : `so_0.2,f_auto,q_auto,w_480,c_limit/${jpgRest.replace(/^[^/]+\//, (seg) => (seg.includes("_") ? "" : seg))}`;

  return `${prefix}${CLOUDINARY_VIDEO_SEGMENT}${transformedRest}`;
}

/**
 * Ensures Cloudinary videos streamed inside the modal use automatic codec
 * and quality optimization even for legacy uploads.
 */
export function getOptimizedVideoUrl(videoUrl: string): string {
  if (!videoUrl || !videoUrl.includes(CLOUDINARY_VIDEO_SEGMENT)) {
    return videoUrl;
  }

  const [prefix, rest] = videoUrl.split(CLOUDINARY_VIDEO_SEGMENT);
  if (!rest || rest.includes("q_auto")) {
    return videoUrl;
  }

  return `${prefix}${CLOUDINARY_VIDEO_SEGMENT}f_auto,q_auto:good,w_720,c_limit/${rest}`;
}
