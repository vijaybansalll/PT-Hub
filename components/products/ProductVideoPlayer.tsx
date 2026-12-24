"use client";

import { useRef, useState } from "react";
import { LuPause, LuPlay, LuVolume2, LuVolumeX } from "react-icons/lu";
import {
  getOptimizedVideoUrl,
  getVideoThumbnailUrl,
} from "@/app/utils/videoUrl";
import { cn } from "@/app/utils/cn";

interface ProductVideoPlayerProps {
  productId: string;
  videoUrl: string;
}

export default function ProductVideoPlayer({
  productId,
  videoUrl,
}: ProductVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isReady, setIsReady] = useState(false);

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  };

  return (
    <div className="relative aspect-[4/3] sm:aspect-square md:aspect-auto md:flex-grow h-full w-full overflow-hidden rounded-sm bg-[#11161e] flex items-center justify-center group/video">
      {!isReady && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#11161e]/35">
          <div className="h-7 w-7 rounded-full border-2 border-white/35 border-t-white animate-spin" />
        </div>
      )}

      <video
        key={productId}
        ref={videoRef}
        src={getOptimizedVideoUrl(videoUrl)}
        poster={getVideoThumbnailUrl(videoUrl) ?? undefined}
        autoPlay
        loop
        muted={isMuted}
        playsInline
        onCanPlay={() => setIsReady(true)}
        onLoadedData={() => setIsReady(true)}
        onError={() => setIsReady(true)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="h-full w-full object-cover bg-[#11161e]"
      />

      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? "Pause video" : "Play video"}
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-sm bg-[#11161e]/60 hover:bg-[#11161e]/85 text-white backdrop-blur-xs transition-all duration-250 border border-white/20 cursor-pointer pointer-events-auto",
            isPlaying
              ? "opacity-0 group-hover/video:opacity-100 scale-95 group-hover/video:scale-100"
              : "opacity-100 scale-100",
          )}
        >
          {isPlaying ? (
            <LuPause className="h-6 w-6 fill-white" />
          ) : (
            <LuPlay className="h-6 w-6 fill-white translate-x-0.5" />
          )}
        </button>
      </div>

      <div className="absolute bottom-3 right-3 z-10">
        <button
          type="button"
          onClick={() => setIsMuted((prev) => !prev)}
          aria-label={isMuted ? "Unmute video" : "Mute video"}
          className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#11161e]/65 hover:bg-[#11161e]/90 text-white backdrop-blur-xs transition-colors cursor-pointer"
        >
          {isMuted ? (
            <LuVolumeX className="h-4 w-4" />
          ) : (
            <LuVolume2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
