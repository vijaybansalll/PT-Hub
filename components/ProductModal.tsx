"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LuX,
  LuPlay,
  LuPause,
  LuVolumeX,
  LuVolume2,
  LuStar,
  LuHeart,
  LuShoppingBag,
  LuShare2,
  LuCheck,
  LuArrowRight,
} from "react-icons/lu";
import { toast } from "sonner";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import {
  getOptimizedVideoUrl,
  getVideoThumbnailUrl,
} from "@/app/utils/videoUrl";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBuyNow: () => void;
  primaryActionLabel?: string;
}

export default function ProductModal({
  product,
  onClose,
  isFavorite,
  onToggleFavorite,
  onBuyNow,
  primaryActionLabel = "Order via WhatsApp",
}: ProductModalProps) {
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (product) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVideoMuted(false);
      setIsVideoPlaying(true);
      setIsVideoReady(false);
      setCopiedLink(false);
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    } else if (triggerRef.current) {
      const prev = triggerRef.current;
      triggerRef.current = null;
      requestAnimationFrame(() => prev.focus?.());
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  const handleShare = async () => {
    if (!product || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/products?q=${encodeURIComponent(product.name)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `${product.name} at ₹${product.price.toLocaleString("en-IN")}`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.success("Product link copied.");
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Dismissed or clipboard blocked
    }
  };

  const categoryMeta = product ? getCategoryMeta(product.category) : null;

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {product && categoryMeta && (
        <div
          key="product-modal-root"
          className="fixed inset-0 z-[80] flex items-center justify-center p-2.5 sm:p-6 md:p-10 pointer-events-none"
        >
          {/* Interruptible Backdrop: stops intercepting clicks immediately on exit */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, pointerEvents: "auto" }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-[#11161e]/65 backdrop-blur-xs"
          />

          {/* Modal Container Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0, pointerEvents: "auto" }}
            exit={{ opacity: 0, scale: 0.96, y: 10, pointerEvents: "none" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            data-slot="dialog-content"
            className="relative z-10 w-full max-w-5xl overflow-hidden rounded-md bg-[#f6f5f1] shadow-2xl border border-[#11161e]/15 max-h-[90vh] md:h-[82vh] md:max-h-[760px] flex flex-col md:flex-row"
          >
            {/* Top-Right Controls */}
            <div className="absolute top-3 right-3 md:top-4 md:right-4 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product link"
                title="Share product"
                className="flex h-9 w-9 items-center justify-center rounded-sm bg-white/95 text-[#11161e] border border-[#11161e]/15 hover:border-[#2563eb] hover:text-[#2563eb] transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <LuCheck className="h-4 w-4 text-emerald-700" />
                ) : (
                  <LuShare2 className="h-4 w-4" />
                )}
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="flex h-9 w-9 items-center justify-center rounded-sm bg-white/95 text-[#11161e] border border-[#11161e]/15 hover:bg-[#11161e] hover:text-white transition-colors cursor-pointer"
              >
                <LuX className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex flex-col md:flex-row w-full flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
              {/* Video Lookbook Column */}
              <div className="w-full md:w-[52%] p-3 sm:p-5 bg-[#efede6] flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-[var(--c-line)]">
                <div className="relative aspect-[4/3] sm:aspect-square md:aspect-auto md:flex-grow h-full w-full overflow-hidden rounded-sm bg-[#11161e] flex items-center justify-center group/video">
                  {!isVideoReady && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#11161e]/35">
                      <div className="h-7 w-7 rounded-full border-2 border-white/35 border-t-white animate-spin" />
                    </div>
                  )}

                  <video
                    key={product.id}
                    ref={videoRef}
                    src={getOptimizedVideoUrl(product.video)}
                    poster={getVideoThumbnailUrl(product.video) ?? undefined}
                    autoPlay
                    loop
                    muted={isVideoMuted}
                    playsInline
                    onCanPlay={() => setIsVideoReady(true)}
                    onLoadedData={() => setIsVideoReady(true)}
                    onError={() => setIsVideoReady(true)}
                    onPlay={() => setIsVideoPlaying(true)}
                    onPause={() => setIsVideoPlaying(false)}
                    className="h-full w-full object-cover bg-[#11161e]"
                  />

                  <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                    <button
                      type="button"
                      onClick={() => {
                        if (!videoRef.current) return;
                        if (videoRef.current.paused) {
                          videoRef.current.play().catch(() => {});
                        } else {
                          videoRef.current.pause();
                        }
                      }}
                      className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-sm bg-[#11161e]/60 hover:bg-[#11161e]/85 text-white backdrop-blur-xs transition-all duration-250 border border-white/20 cursor-pointer pointer-events-auto",
                        isVideoPlaying
                          ? "opacity-0 group-hover/video:opacity-100 scale-95 group-hover/video:scale-100"
                          : "opacity-100 scale-100",
                      )}
                      aria-label={isVideoPlaying ? "Pause video" : "Play video"}
                    >
                      {isVideoPlaying ? (
                        <LuPause className="h-6 w-6 fill-white" />
                      ) : (
                        <LuPlay className="h-6 w-6 fill-white translate-x-0.5" />
                      )}
                    </button>
                  </div>

                  <div className="absolute bottom-3 right-3 z-10">
                    <button
                      type="button"
                      onClick={() => setIsVideoMuted(!isVideoMuted)}
                      aria-label={isVideoMuted ? "Unmute video" : "Mute video"}
                      className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#11161e]/65 hover:bg-[#11161e]/90 text-white backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      {isVideoMuted ? (
                        <LuVolumeX className="h-4 w-4" />
                      ) : (
                        <LuVolume2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Details Column */}
              <div className="w-full md:w-[48%] p-5 sm:p-7 md:p-9 flex flex-col justify-between md:overflow-y-auto md:max-h-full bg-white">
                <div>
                  <div className="flex flex-wrap items-center gap-2 pr-20">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-0.5 text-xs font-medium",
                        categoryMeta.badgeClass,
                      )}
                    >
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", categoryMeta.dotClass)}
                      />
                      {categoryMeta.label}
                    </span>
                    {product.isNew && (
                      <span className="rounded-sm bg-[#11161e] text-[#f6f5f1] px-2.5 py-0.5 text-xs font-medium">
                        New
                      </span>
                    )}
                    {product.isPopular && (
                      <span className="rounded-sm bg-[#f5efe6] text-[#6d532d] border border-[#dfd0b8] px-2.5 py-0.5 text-xs font-medium">
                        Bestseller
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 font-display text-2xl sm:text-3xl md:text-4xl font-normal leading-[1.06] tracking-[-0.025em] text-[#11161e]">
                    {product.name}
                  </h2>

                  <div className="mt-4 flex items-center justify-between gap-4 border-b border-[var(--c-line)] pb-4">
                    <span className="text-2xl sm:text-3xl font-semibold text-[#11161e] tabular-nums">
                      ₹
                      {product.price.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>

                    <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                      <LuStar
                        className="h-4 w-4 fill-[#8b6d43] text-[#8b6d43]"
                        aria-hidden="true"
                      />
                      <span className="font-semibold text-[#11161e] tabular-nums">
                        {product.rating.toFixed(1)}
                      </span>
                      <span className="text-[var(--c-muted)] tabular-nums">
                        ({product.reviewsCount})
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 text-sm sm:text-[15px] text-[var(--c-muted)] leading-[1.68] whitespace-pre-line">
                    {product.description}
                  </p>

                  <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--c-line)] pt-5 text-xs">
                    <div>
                      <dt className="text-[var(--c-muted)]">Preview</dt>
                      <dd className="mt-0.5 font-semibold text-[#11161e]">
                        Real video
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--c-muted)]">Inspection</dt>
                      <dd className="mt-0.5 font-semibold text-[#11161e]">
                        Hand-checked
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--c-muted)]">Payment</dt>
                      <dd className="mt-0.5 font-semibold text-[#11161e]">
                        UPI &amp; Bank
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Desktop Action Bar */}
                <div className="hidden md:flex mt-8 pt-5 border-t border-[var(--c-line)] gap-3">
                  <button
                    type="button"
                    onClick={onBuyNow}
                    className="btn-flood flex-1 inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#11161e] text-[#f6f5f1] px-6 h-12 text-sm font-semibold cursor-pointer [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
                  >
                    <LuShoppingBag className="h-4 w-4" />
                    <span>{primaryActionLabel}</span>
                    <LuArrowRight className="btn-arrow h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onToggleFavorite}
                    aria-pressed={isFavorite}
                    className={cn(
                      "inline-flex items-center justify-center gap-2 rounded-sm border px-5 h-12 text-sm font-medium transition-colors cursor-pointer",
                      isFavorite
                        ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
                        : "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#2563eb]",
                    )}
                  >
                    <LuHeart
                      className={cn("h-4 w-4", isFavorite && "fill-[#2563eb]")}
                    />
                    <span>{isFavorite ? "Saved" : "Save"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Fixed Bottom Action Bar */}
            <div className="md:hidden shrink-0 border-t border-[var(--c-line)] bg-white p-3 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={isFavorite ? "Remove from wishlist" : "Save item"}
                aria-pressed={isFavorite}
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border transition-colors cursor-pointer",
                  isFavorite
                    ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]"
                    : "border-[var(--c-line-strong)] bg-white text-[#11161e]",
                )}
              >
                <LuHeart
                  className={cn("h-4.5 w-4.5", isFavorite && "fill-[#2563eb]")}
                />
              </button>
              <button
                type="button"
                onClick={onBuyNow}
                className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-sm bg-[#11161e] text-[#f6f5f1] text-sm font-semibold active:scale-[0.985] transition-transform cursor-pointer"
              >
                <LuShoppingBag className="h-4 w-4" />
                <span>{primaryActionLabel}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
