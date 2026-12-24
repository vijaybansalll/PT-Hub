"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LuX,
  LuShoppingBag,
  LuShare2,
  LuCheck,
  LuArrowRight,
} from "react-icons/lu";
import { toast } from "sonner";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import ProductVideoPlayer from "@/components/products/ProductVideoPlayer";
import FavoriteButton from "@/components/shared/FavoriteButton";
import RatingSummary from "@/components/shared/RatingSummary";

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
  const [copiedLink, setCopiedLink] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (product) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, pointerEvents: "auto" }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-[#11161e]/65 backdrop-blur-xs"
          />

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

            <div className="flex flex-col md:flex-row w-full flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
              <div className="w-full md:w-[52%] p-3 sm:p-5 bg-[#efede6] flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-[var(--c-line)]">
                <ProductVideoPlayer
                  key={product.id}
                  productId={product.id}
                  videoUrl={product.video}
                />
              </div>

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
                    <RatingSummary
                      rating={product.rating}
                      reviewsCount={product.reviewsCount}
                      className="text-sm"
                    />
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

                  <FavoriteButton
                    isFavorite={isFavorite}
                    onToggle={onToggleFavorite}
                    variant="surface"
                    label={isFavorite ? "Saved" : "Save"}
                  />
                </div>
              </div>
            </div>

            <div className="md:hidden shrink-0 border-t border-[var(--c-line)] bg-white p-3 flex items-center gap-2.5">
              <FavoriteButton
                isFavorite={isFavorite}
                onToggle={onToggleFavorite}
                variant="surface"
                className="h-11 w-11 rounded-sm border border-[var(--c-line-strong)]"
              />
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
