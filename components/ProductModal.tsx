"use client";

import { useEffect, useState, useRef } from "react";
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
} from "react-icons/lu";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBuyNow: () => void;
}

export default function ProductModal({
  product,
  onClose,
  isFavorite,
  onToggleFavorite,
  onBuyNow,
}: ProductModalProps) {
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (product) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVideoMuted(false);
      setIsVideoPlaying(true);
    }
  }, [product]);

  const categoryMeta = product ? getCategoryMeta(product.category) : null;

  return (
    <AnimatePresence>
      {product && categoryMeta && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 md:p-10">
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
            layoutId={`card-${product.id}`}
            role="dialog"
            aria-modal="true"
            data-slot="dialog-content"
            className="relative z-10 w-full max-w-5xl md:overflow-hidden rounded-2xl md:rounded-3xl bg-slate-50 shadow-2xl border border-slate-200/80 h-fit md:h-[82vh] max-h-[760px] flex flex-col md:flex-row transition-colors duration-300"
          >
            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-3.5 right-3.5 md:top-4 md:right-4 z-20 flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 hover:bg-blue-50 hover:text-blue-700 shadow-md hover:scale-105 active:scale-95 transition-all backdrop-blur-md cursor-pointer border border-slate-200/80"
            >
              <LuX className="h-4 w-4 md:h-4.5 md:w-4.5" />
            </Button>

            {/* Inner Content Container */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.25 }}
              className="flex flex-col md:flex-row w-full h-full"
            >
              {/* Left Side Media Section */}
              <div className="w-full md:w-1/2 p-2.5 md:p-6 flex flex-col border-b md:border-b-0 md:border-r border-slate-200/70 bg-slate-50">
                <div className="relative aspect-square md:aspect-auto md:flex-grow h-full w-full overflow-hidden rounded-xl md:rounded-2xl bg-slate-950 flex items-center justify-center shadow-inner group/video">
                  <video
                    key={product.id}
                    ref={videoRef}
                    src={product.video}
                    autoPlay
                    loop
                    muted={isVideoMuted}
                    playsInline
                    onPlay={() => setIsVideoPlaying(true)}
                    onPause={() => setIsVideoPlaying(false)}
                    className="h-full w-full object-cover bg-slate-950"
                  />

                  {/* Mobile Category Badge */}
                  <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-2 pointer-events-none">
                    <Badge
                      className={cn(
                        "inline-flex md:hidden items-center rounded-full px-3 py-1 text-[10px] font-bold shadow-md border h-auto",
                        categoryMeta.badgeClass,
                      )}
                    >
                      {categoryMeta.label}
                    </Badge>
                  </div>

                  {/* Center Play/Pause Button */}
                  <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                    <button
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
                        "flex h-16 w-16 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-md transition-all duration-300 shadow-2xl border border-white/15 cursor-pointer pointer-events-auto hover:scale-110 active:scale-95",
                        isVideoPlaying
                          ? "opacity-0 group-hover/video:opacity-100 scale-90 group-hover/video:scale-100"
                          : "opacity-100 scale-100",
                      )}
                      aria-label={isVideoPlaying ? "Pause video" : "Play video"}
                    >
                      {isVideoPlaying ? (
                        <LuPause className="h-7 w-7 fill-white text-white" />
                      ) : (
                        <LuPlay className="h-7 w-7 fill-white text-white translate-x-0.5" />
                      )}
                    </button>
                  </div>

                  {/* Volume Toggle */}
                  <div className="absolute bottom-4 right-4 z-10 flex gap-2">
                    <button
                      onClick={() => setIsVideoMuted(!isVideoMuted)}
                      aria-label={isVideoMuted ? "Unmute video" : "Mute video"}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
                    >
                      {isVideoMuted ? (
                        <LuVolumeX className="h-4.5 w-4.5" />
                      ) : (
                        <LuVolume2 className="h-4.5 w-4.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Side Info Section */}
              <div className="w-full md:w-1/2 p-4 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[46vh] md:max-h-full font-sans bg-white">
                <div>
                  {/* Category Tag */}
                  <Badge
                    variant="secondary"
                    className={cn(
                      "hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border h-auto",
                      categoryMeta.badgeClass,
                    )}
                  >
                    <span
                      className={cn("h-1.5 w-1.5 rounded-full", categoryMeta.dotClass)}
                    />
                    {categoryMeta.label}
                  </Badge>

                  {/* Title & Price */}
                  <div className="mt-2 md:mt-4 flex flex-col md:flex-row items-start justify-between gap-2 md:gap-4">
                    <h2 className="font-display text-xl md:text-3xl font-bold text-slate-900 tracking-tight flex-1 leading-tight">
                      {product.name}
                    </h2>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xl md:text-2xl font-extrabold text-blue-600">
                        ₹{product.price.toFixed(2)}
                      </span>
                      {/* Mobile Favorite Button */}
                      <button
                        onClick={onToggleFavorite}
                        className={cn(
                          "inline-flex md:hidden p-2 rounded-full border transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer",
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
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <LuStar
                          key={i}
                          className={cn(
                            "h-3.5 w-3.5 md:h-4 md:w-4",
                            i < Math.floor(product.rating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200",
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-slate-800 ml-1">
                      {product.rating}
                    </span>
                    <span className="text-xs text-slate-500">
                      ({product.reviewsCount} verified reviews)
                    </span>
                  </div>

                  <div className="border-b border-slate-100 md:my-5 my-3" />

                  {/* Description text */}
                  <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                    {product.description}
                  </p>

                  {/* Boutique Trust Highlights */}
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="flex items-center gap-2 rounded-xl bg-blue-50/80 border border-blue-100 px-3 py-2 text-[11px] font-medium text-blue-900">
                      <LuSparkles className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                      <span>Curated Quality</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-indigo-50/80 border border-indigo-100 px-3 py-2 text-[11px] font-medium text-indigo-900">
                      <LuShieldCheck className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                      <span>Real Video Check</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-sky-50/80 border border-sky-100 px-3 py-2 text-[11px] font-medium text-sky-900">
                      <LuTruck className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                      <span>UPI &amp; COD Ready</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action buttons */}
                <div className="mt-5 md:mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                  <Button
                    onClick={onBuyNow}
                    className="flex-1 py-2.5 px-5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs md:text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:scale-[1.01] active:scale-95 transition-all text-center flex items-center justify-center gap-2 cursor-pointer h-11 md:h-12 border-0"
                  >
                    <LuShoppingBag className="h-4 w-4" />
                    Order via WhatsApp
                  </Button>

                  <Button
                    variant={isFavorite ? "secondary" : "outline"}
                    onClick={onToggleFavorite}
                    className={cn(
                      "hidden md:flex py-2.5 px-5 rounded-full font-bold text-xs md:text-sm items-center justify-center gap-2 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer h-11 md:h-12 border",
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
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
