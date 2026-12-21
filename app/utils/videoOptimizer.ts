export interface VideoOptimizationResult {
  file: File;
  originalSize: number;
  optimizedSize: number;
  wasOptimized: boolean;
  savedPercent: number;
  width: number;
  height: number;
}

const TARGET_MAX_WIDTH = 540;
const TARGET_MAX_HEIGHT = 960;
const TARGET_VIDEO_BITRATE = 550_000; // ~550 kbps compact web stream
const TARGET_AUDIO_BITRATE = 48_000;
const TARGET_FPS = 24;
const SKIP_CLIENT_SIZE_BYTES = 1 * 1024 * 1024; // Already tiny (< 1MB WebM)
const MAX_CLIENT_DURATION_SECONDS = 45; // Avoid long 1x waits on lengthy clips

function pickSupportedMimeType(): string | null {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return null;
  }

  // Prioritize WebM (VP9/VP8) for smaller file sizes, falling back to MP4 only if WebM is unsupported
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
  ];

  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return null;
}

function toEvenDimension(value: number): number {
  return Math.max(2, Math.floor(value / 2) * 2);
}

function computeTargetDimensions(srcWidth: number, srcHeight: number) {
  const widthScale = srcWidth > TARGET_MAX_WIDTH ? TARGET_MAX_WIDTH / srcWidth : 1;
  const heightScale =
    srcHeight > TARGET_MAX_HEIGHT ? TARGET_MAX_HEIGHT / srcHeight : 1;
  const scale = Math.min(widthScale, heightScale, 1);

  return {
    width: toEvenDimension(srcWidth * scale),
    height: toEvenDimension(srcHeight * scale),
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Optimizes a product video file in the browser before upload by capping
 * resolution and bitrate, safely falling back to the original file whenever
 * optimization is unnecessary, unsupported, or does not reduce file size.
 */
export async function optimizeVideoFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<VideoOptimizationResult> {
  const originalSize = file.size;

  const fallback = (width = 0, height = 0): VideoOptimizationResult => ({
    file,
    originalSize,
    optimizedSize: originalSize,
    wasOptimized: false,
    savedPercent: 0,
    width,
    height,
  });

  if (typeof window === "undefined" || typeof document === "undefined") {
    return fallback();
  }

  const mimeType = pickSupportedMimeType();
  if (!mimeType) {
    return fallback();
  }

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "auto";
  video.playsInline = true;
  video.src = objectUrl;

  let audioCtx: AudioContext | null = null;

  try {
    await new Promise<void>((resolve, reject) => {
      const onLoaded = () => {
        cleanupListeners();
        resolve();
      };
      const onError = () => {
        cleanupListeners();
        reject(new Error("Failed to load video metadata"));
      };
      const cleanupListeners = () => {
        video.removeEventListener("loadedmetadata", onLoaded);
        video.removeEventListener("error", onError);
      };
      video.addEventListener("loadedmetadata", onLoaded);
      video.addEventListener("error", onError);
    });

    const srcWidth = video.videoWidth || 0;
    const srcHeight = video.videoHeight || 0;
    const duration = Number.isFinite(video.duration) ? video.duration : 0;

    if (srcWidth === 0 || srcHeight === 0 || duration <= 0) {
      return fallback(srcWidth, srcHeight);
    }

    const estimatedBitrate = (originalSize * 8) / duration;
    const isAlreadyWebm =
      file.type.toLowerCase() === "video/webm" ||
      file.name.toLowerCase().endsWith(".webm");
    const targetIsWebm = mimeType.startsWith("video/webm");
    const needsResize =
      srcWidth > TARGET_MAX_WIDTH || srcHeight > TARGET_MAX_HEIGHT;
    const needsReencode =
      (!isAlreadyWebm && targetIsWebm) ||
      originalSize > SKIP_CLIENT_SIZE_BYTES ||
      needsResize ||
      estimatedBitrate > TARGET_VIDEO_BITRATE * 1.2;

    if (!needsReencode || duration > MAX_CLIENT_DURATION_SECONDS) {
      return fallback(srcWidth, srcHeight);
    }

    const { width, height } = computeTargetDimensions(srcWidth, srcHeight);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx || typeof canvas.captureStream !== "function") {
      return fallback(srcWidth, srcHeight);
    }

    const canvasStream = canvas.captureStream(TARGET_FPS);
    const combinedStream = new MediaStream(canvasStream.getVideoTracks());

    // Preserve audio track silently via Web Audio when unmuted playback is permitted
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        dest.stream
          .getAudioTracks()
          .forEach((track) => combinedStream.addTrack(track));
      }
    } catch {
      // Proceed video-only if audio routing is unsupported
    }

    video.muted = false;
    try {
      await video.play();
    } catch {
      video.muted = true;
      await video.play();
    }

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: TARGET_VIDEO_BITRATE,
      audioBitsPerSecond: TARGET_AUDIO_BITRATE,
    });

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    const recordedBlob = await new Promise<Blob>((resolve, reject) => {
      let rafId = 0;
      let stopped = false;

      const stopRecording = () => {
        if (stopped) return;
        stopped = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      };

      const drawFrame = () => {
        if (stopped) return;
        ctx.drawImage(video, 0, 0, width, height);
        if (onProgress && duration > 0) {
          const pct = Math.min(99, Math.round((video.currentTime / duration) * 100));
          onProgress(pct);
        }
        if (video.ended || video.paused) {
          stopRecording();
          return;
        }
        rafId = requestAnimationFrame(drawFrame);
      };

      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: mimeType.split(";")[0] }));
      };
      recorder.onerror = () => {
        reject(new Error("MediaRecorder failed during optimization"));
      };
      video.addEventListener("ended", stopRecording, { once: true });

      const safetyTimeout = window.setTimeout(
        stopRecording,
        (MAX_CLIENT_DURATION_SECONDS + 10) * 1000,
      );
      recorder.addEventListener(
        "stop",
        () => window.clearTimeout(safetyTimeout),
        { once: true },
      );

      recorder.start(250);
      rafId = requestAnimationFrame(drawFrame);
    });

    onProgress?.(100);

    const baseMime = mimeType.split(";")[0];
    const shouldKeepOriginal =
      recordedBlob.size === 0 ||
      (isAlreadyWebm && recordedBlob.size >= originalSize * 0.95) ||
      (!isAlreadyWebm && recordedBlob.size >= originalSize);

    if (shouldKeepOriginal) {
      return fallback(width, height);
    }

    const ext = baseMime === "video/mp4" ? "mp4" : "webm";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const optimizedFile = new File([recordedBlob], `${baseName}-opt.${ext}`, {
      type: baseMime,
      lastModified: Date.now(),
    });

    const savedPercent = Math.max(
      1,
      Math.round(((originalSize - optimizedFile.size) / originalSize) * 100),
    );

    return {
      file: optimizedFile,
      originalSize,
      optimizedSize: optimizedFile.size,
      wasOptimized: true,
      savedPercent,
      width,
      height,
    };
  } catch {
    return fallback();
  } finally {
    video.pause();
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(objectUrl);
    if (audioCtx && audioCtx.state !== "closed") {
      audioCtx.close().catch(() => {});
    }
  }
}
