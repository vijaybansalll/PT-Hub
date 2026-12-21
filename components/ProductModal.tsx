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
  LuShieldCheck,
  LuSparkles,
  LuTruck,
  LuShare2,
  LuCheck,
} from "react-icons/lu";
import { toast } from "sonner";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import {
  getOptimizedVideoUrl,
  getVideoThumbnailUrl,
} from "@/app/utils/videoUrl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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

  useEffect(() => {
    if (product) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVideoMuted(false);
      setIsVideoPlaying(true);
      setIsVideoReady(false);
      setCopiedLink(false);
    }
  }, [product]);

  // Escape key & scroll lock while modal is open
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
          text: `${product.name} — ₹${product.price.toLocaleString("en-IN")}`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.success("Product link copied to clipboard!");
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // User dismissed share sheet or clipboard denied
    }
  };

  const categoryMeta = product ? getCategoryMeta(product.category) : null;

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {product && categoryMeta && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-2.5 sm:p-6 md:p-10">
          {/* Blur Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          {/* Modal Container Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            data-slot="dialog-content"
            className="relative z-10 w-full max-w-5xl overflow-hidden rounded-2xl md:rounded-3xl bg-slate-50 shadow-2xl border border-slate-200/80 max-h-[90vh] md:h-[82vh] md:max-h-[760px] flex flex-col md:flex-row transition-colors duration-300"
          >
            {/* Top-Right Action Controls: Share & Close */}
            <div className="absolute top-3 right-3 md:top-4 md:right-4 z-20 flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleShare}
                aria-label="Share product link"
                title="Share product"
                className="flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 hover:bg-blue-50 hover:text-blue-700 shadow-md hover:scale-105 active:scale-95 transition-all backdrop-blur-md cursor-pointer border border-slate-200/80"
              >
                {copiedLink ? (
                  <LuCheck className="h-4 w-4 text-emerald-600" />
                ) : (
                  <LuShare2 className="h-3.5 w-3.5 md:h-4 md:w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label="Close product details"
                className="flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 hover:bg-blue-50 hover:text-blue-700 shadow-md hover:scale-105 active:scale-95 transition-all backdrop-blur-md cursor-pointer border border-slate-200/80"
              >
                <LuX className="h-4 w-4 md:h-4.5 md:w-4.5" />
              </Button>
            </div>

            {/* Inner Content Container (Scrollable on Mobile above Fixed Footer) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.08, duration: 0.22 }}
              className="flex flex-col md:flex-row w-full flex-1 min-h-0 overflow-y-auto md:overflow-hidden"
            >
              {/* Left Side Media Section */}
              <div className="w-full md:w-1/2 p-2 sm:p-4 md:p-6 flex flex-col border-b md:border-b-0 md:border-r border-slate-200/70 bg-slate-50 shrink-0">
                <div className="relative aspect-[4/3] sm:aspect-square md:aspect-auto md:flex-grow h-full w-full overflow-hidden rounded-xl md:rounded-2xl bg-slate-950 flex items-center justify-center shadow-inner group/video">
                  {!isVideoReady && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-950/30">
                      <div className="h-8 w-8 rounded-full border-2 border-white/40 border-t-white animate-spin" />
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
                    className="h-full w-full object-cover bg-slate-950"
                  />

                  {/* Mobile Category Badge */}
                  <div className="absolute top-2.5 left-2.5 z-20 flex flex-wrap gap-2 pointer-events-none">
                    <Badge
                      className={cn(
                        "inline-flex md:hidden items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-md border h-auto",
                        categoryMeta.badgeClass,
                      )}
                    >
                      {categoryMeta.label}
                    </Badge>
                  </div>

                  {/* Center Play/Pause Button */}
                  <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                    <button
                      type="button"
                      onClick={() => {
                        if (videoRef.current) {
                          if (videoRef.current.paused) {
                            videoRef.current.play();
                          } else {
                            videoRef.current.pause();
                          }
                        }
                      }}
                      className={cn(
                        "flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-md transition-all duration-300 shadow-2xl border border-white/15 cursor-pointer pointer-events-auto hover:scale-110 active:scale-95",
                        isVideoPlaying
                          ? "opacity-0 group-hover/video:opacity-100 scale-90 group-hover/video:scale-100"
                          : "opacity-100 scale-100",
                      )}
                      aria-label={isVideoPlaying ? "Pause video" : "Play video"}
                    >
                      {isVideoPlaying ? (
                        <LuPause className="h-5 w-5 sm:h-7 sm:w-7 fill-white text-white" />
                      ) : (
                        <LuPlay className="h-5 w-5 sm:h-7 sm:w-7 fill-white text-white translate-x-0.5" />
                      )}
                    </button>
                  </div>

                  {/* Volume Toggle */}
                  <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 z-10 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsVideoMuted(!isVideoMuted)}
                      aria-label={isVideoMuted ? "Unmute video" : "Mute video"}
                      className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
                    >
                      {isVideoMuted ? (
                        <LuVolumeX className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                      ) : (
                        <LuVolume2 className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Side Info Section */}
              <div className="w-full md:w-1/2 p-3.5 sm:p-5 md:p-8 flex flex-col justify-between md:overflow-y-auto md:max-h-full font-sans bg-white">
                <div>
                  {/* Category & Status Tags */}
                  <div className="hidden md:flex flex-wrap items-center gap-2 pr-16">
                    <Badge
                      variant="secondary"
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border h-auto",
                        categoryMeta.badgeClass,
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          categoryMeta.dotClass,
                        )}
                      />
                      {categoryMeta.label}
                    </Badge>
                    {product.isNew && (
                      <Badge className="rounded-full bg-blue-600 text-white border-0 px-2.5 py-0.5 text-[10px] font-bold h-auto">
                        NEW
                      </Badge>
                    )}
                    {product.isPopular && (
                      <Badge className="rounded-full bg-amber-500 text-white border-0 px-2.5 py-0.5 text-[10px] font-bold h-auto">
                        BESTSELLER
                      </Badge>
                    )}
                  </div>

                  {/* Title & Price */}
                  <div className="mt-1 md:mt-4 flex items-start justify-between gap-2 md:gap-4">
                    <h2 className="font-display text-lg sm:text-2xl md:text-3xl font-bold text-slate-900 tracking-tight flex-1 leading-tight">
                      {product.name}
                    </h2>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-lg sm:text-xl md:text-2xl font-extrabold text-blue-600">
                        ₹
                        {product.price.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                      {/* Mobile Favorite Button */}
                      <button
                        type="button"
                        onClick={onToggleFavorite}
                        className={cn(
                          "inline-flex md:hidden p-1.5 rounded-full border transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer",
                          isFavorite
                            ? "bg-blue-50 text-blue-600 border-blue-200"
                            : "bg-white text-slate-500 border-slate-200 hover:text-blue-600",
                        )}
                        aria-label={
                          isFavorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                      >
                        <LuHeart
                          className={cn(
                            "h-4 w-4",
                            isFavorite && "fill-blue-600 text-blue-600",
                          )}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Rating summary */}
                  <div className="mt-1.5 sm:mt-2.5 flex items-center gap-1.5">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <LuStar
                          key={i}
                          className={cn(
                            "h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4",
                            i < Math.floor(product.rating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200",
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold text-slate-800 ml-1">
                      {product.rating.toFixed(1)}
                    </span>
                    <span className="text-[11px] sm:text-xs text-slate-500">
                      ({product.reviewsCount} reviews)
                    </span>
                  </div>

                  <div className="border-b border-slate-100 my-2.5 md:my-5" />

                  {/* Description text */}
                  <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>

                  {/* Boutique Trust Highlights */}
                  <div className="mt-3.5 sm:mt-5 grid grid-cols-3 gap-1.5 sm:gap-2">
                    <div className="flex items-center gap-1.5 rounded-xl bg-blue-50/80 border border-blue-100 px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-medium text-blue-900">
                      <LuSparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">Curated</span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-xl bg-indigo-50/80 border border-indigo-100 px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-medium text-indigo-900">
                      <LuShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-indigo-600 shrink-0" />
                      <span className="truncate">Real Video</span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-xl bg-sky-50/80 border border-sky-100 px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-medium text-sky-900">
                      <LuTruck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-sky-600 shrink-0" />
                      <span className="truncate">UPI &amp; COD</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action buttons (Desktop) */}
                <div className="hidden md:flex mt-6 pt-4 border-t border-slate-100 flex-row gap-2.5">
                  <Button
                    onClick={onBuyNow}
                    className="flex-1 py-2.5 px-5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:scale-[1.01] active:scale-95 transition-all text-center flex items-center justify-center gap-2 cursor-pointer h-12 border-0"
                  >
                    <LuShoppingBag className="h-4 w-4" />
                    {primaryActionLabel}
                  </Button>

                  <Button
                    variant={isFavorite ? "secondary" : "outline"}
                    onClick={onToggleFavorite}
                    className={cn(
                      "flex py-2.5 px-5 rounded-full font-bold text-sm items-center justify-center gap-2 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer h-12 border",
                      isFavorite
                        ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                        : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50",
                    )}
                  >
                    <LuHeart
                      className={cn(
                        "h-4 w-4",
                        isFavorite && "fill-blue-600 text-blue-600",
                      )}
                    />
                    {isFavorite ? "Saved" : "Save"}
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* Fixed Bottom Order Button (Mobile Only) */}
            <div className="md:hidden shrink-0 border-t border-slate-200/80 bg-white/95 backdrop-blur-md p-3">
              <Button
                onClick={onBuyNow}
                className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-600/25 active:scale-95 transition-all text-center flex items-center justify-center gap-2 cursor-pointer h-10.5 border-0"
              >
                <LuShoppingBag className="h-4 w-4" />
                {primaryActionLabel}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
