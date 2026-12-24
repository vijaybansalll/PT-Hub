"use client";

import { memo } from "react";
import { LuPlay, LuArrowUpRight } from "react-icons/lu";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import { getVideoThumbnailUrl } from "@/app/utils/videoUrl";
import FavoriteButton from "@/components/shared/FavoriteButton";
import RatingSummary from "@/components/shared/RatingSummary";

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onSelect: (product: Product) => void;
  layout?: "card" | "list";
}

function ProductMedia({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const thumbnailUrl = getVideoThumbnailUrl(product.video);
  const mediaClass = cn(
    "h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]",
    className,
  );

  if (thumbnailUrl) {
    /* eslint-disable-next-line @next/next/no-img-element */
    return (
      <img
        src={thumbnailUrl}
        alt={product.name}
        loading="lazy"
        decoding="async"
        className={mediaClass}
      />
    );
  }

  return (
    <video
      src={`${product.video}#t=0.1`}
      preload="none"
      playsInline
      muted
      className={mediaClass}
    />
  );
}

function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onSelect,
  layout = "card",
}: ProductCardProps) {
  const categoryMeta = getCategoryMeta(product.category);
  const statusLabel = product.isNew
    ? "New"
    : product.isPopular
      ? "Bestseller"
      : null;

  const formattedPrice = `₹${product.price.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
  })}`;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(product);
    }
  };

  if (layout === "list") {
    return (
      <article
        onClick={() => onSelect(product)}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        data-cursor="Watch"
        className="group relative flex flex-row items-stretch gap-4 sm:gap-6 cursor-pointer rounded-[10px] bg-white p-3 sm:p-3.5 ring-1 ring-[#11161e]/8 transition-[box-shadow,ring-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:ring-[#2563eb]/35 hover:shadow-[0_14px_34px_-20px_rgba(17,22,30,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
      >
        <div className="relative w-28 sm:w-44 aspect-square sm:aspect-[4/3] shrink-0 overflow-hidden rounded-[7px] bg-[#ebe8e0]">
          <ProductMedia product={product} />
          <div className="pointer-events-none absolute inset-0 bg-[#11161e]/10 group-hover:bg-[#11161e]/25 transition-colors duration-300" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 bottom-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-[#11161e] shadow-sm backdrop-blur-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          >
            <LuPlay className="h-3 w-3 fill-[#11161e] translate-x-[0.5px]" />
          </span>
        </div>

        <div className="flex flex-1 min-w-0 flex-col justify-between py-0.5 sm:py-1">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[var(--c-muted)] min-w-0">
                <span className="truncate">{categoryMeta.shortLabel}</span>
                {statusLabel && (
                  <>
                    <span aria-hidden="true" className="text-[#11161e]/20">
                      /
                    </span>
                    <span
                      className={cn(
                        "font-medium",
                        product.isNew ? "text-[#2563eb]" : "text-[#8b6d43]",
                      )}
                    >
                      {statusLabel}
                    </span>
                  </>
                )}
              </div>

              <FavoriteButton
                isFavorite={isFavorite}
                onToggle={(e) => onToggleFavorite(product.id, e)}
                size="sm"
                variant="surface"
              />
            </div>

            <h3 className="mt-1 font-display text-lg sm:text-2xl leading-[1.15] tracking-[-0.02em] text-[#11161e] truncate transition-colors duration-200 group-hover:text-[#2563eb]">
              {product.name}
            </h3>

            {product.description && (
              <p className="hidden sm:block mt-1.5 text-sm text-[var(--c-muted)] line-clamp-2 max-w-2xl leading-relaxed">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-3 flex items-end justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="text-base sm:text-lg font-semibold text-[#11161e] tabular-nums tracking-[-0.015em]">
                {formattedPrice}
              </span>
              <RatingSummary
                rating={product.rating}
                reviewsCount={product.reviewsCount}
                className="hidden sm:inline-flex"
              />
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563eb] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5">
              <span>Watch clip</span>
              <LuArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onSelect(product)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      data-cursor="Watch"
      className="group relative flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563eb] rounded-[10px]"
    >
      <div className="relative w-full aspect-[4/5] overflow-hidden rounded-[10px] bg-[#ebe8e0] ring-1 ring-[#11161e]/8 transition-[box-shadow,ring-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ring-[#2563eb]/30 group-hover:shadow-[0_18px_42px_-22px_rgba(17,22,30,0.28)]">
        <ProductMedia product={product} />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#11161e]/38 via-[#11161e]/8 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-400" />

        {statusLabel && (
          <span
            className={cn(
              "pointer-events-none absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-[-0.01em] backdrop-blur-xs",
              product.isNew
                ? "bg-[#11161e]/88 text-[#f6f5f1]"
                : "bg-white/92 text-[#11161e] ring-1 ring-[#11161e]/10",
            )}
          >
            {statusLabel}
          </span>
        )}

        <FavoriteButton
          isFavorite={isFavorite}
          onToggle={(e) => onToggleFavorite(product.id, e)}
          className="absolute top-3 right-3 z-10"
        />

        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-1.5 text-[#11161e] shadow-sm backdrop-blur-xs transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]">
          <LuPlay className="h-3 w-3 fill-[#11161e] translate-x-[0.5px] shrink-0" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-semibold tracking-[-0.01em] opacity-0 transition-[max-width,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:max-w-[72px] group-hover:opacity-100">
            Watch clip
          </span>
        </div>
      </div>

      <div className="pt-3.5 px-0.5 flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[19px] sm:text-[21px] leading-[1.15] tracking-[-0.02em] text-[#11161e] truncate transition-colors duration-200 group-hover:text-[#2563eb]">
            {product.name}
          </h3>
          <span className="shrink-0 text-[15px] sm:text-base font-semibold text-[#11161e] tabular-nums tracking-[-0.015em]">
            {formattedPrice}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-[var(--c-muted)]">
          <span className="truncate">{categoryMeta.shortLabel}</span>
          <RatingSummary
            rating={product.rating}
            reviewsCount={product.reviewsCount}
          />
        </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);
