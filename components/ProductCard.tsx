"use client";

import { memo } from "react";
import {
  LuHeart,
  LuStar,
  LuPlay,
  LuArrowUpRight,
  LuPlus,
  LuThumbsUp,
} from "react-icons/lu";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import { getVideoThumbnailUrl } from "@/app/utils/videoUrl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onSelect: (product: Product) => void;
  layout?: "card" | "list";
}

function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onSelect,
  layout = "card",
}: ProductCardProps) {
  const categoryMeta = getCategoryMeta(product.category);
  const thumbnailUrl = getVideoThumbnailUrl(product.video);
  const isList = layout === "list";

  return (
    <div
      onClick={() => onSelect(product)}
      className={cn(
        "group relative isolate z-0 flex items-stretch gap-3 overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-2.5 sm:p-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-lg hover:shadow-blue-950/10 cursor-pointer transition-all duration-300",
        isList ? "flex-row sm:gap-5" : "flex-row sm:flex-col sm:gap-0",
      )}
    >
      {/* Desktop Top-Left Status Badges (Card Mode) */}
      {!isList && (
        <div className="hidden sm:flex absolute top-5 left-5 z-10 flex-col gap-1 font-sans pointer-events-none">
          {product.isNew ? (
            <Badge className="px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm rounded-full tracking-wider border-0 h-auto bg-gradient-to-r from-blue-600 to-indigo-600">
              NEW
            </Badge>
          ) : null}
          {product.isPopular ? (
            <Badge className="px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm rounded-full tracking-wider border-0 h-auto bg-gradient-to-r from-amber-500 to-orange-500">
              BESTSELLER
            </Badge>
          ) : null}
        </div>
      )}

      {/* Desktop Heart Favourites Toggle (Card Mode) */}
      {!isList && (
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => onToggleFavorite(product.id, e)}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className="hidden sm:flex absolute top-5 right-5 z-10 h-9 w-9 items-center justify-center rounded-full bg-white/90 border border-slate-200/80 text-slate-500 hover:text-blue-600 shadow-sm hover:scale-110 active:scale-95 transition-all cursor-pointer"
        >
          <LuHeart
            className={cn(
              "h-4.5 w-4.5 transition-colors",
              isFavorite ? "fill-blue-600 text-blue-600" : "text-slate-500",
            )}
          />
        </Button>
      )}

      {/* Media Preview Area (Lightweight Poster Image in Grid, Video in Modal) */}
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl bg-blue-50/50",
          isList
            ? "w-28 h-28 sm:w-40 sm:h-36 sm:rounded-2xl"
            : "w-28 h-28 sm:w-full sm:h-auto sm:aspect-square sm:rounded-2xl",
        )}
      >
        {thumbnailUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={thumbnailUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <video
            src={`${product.video}#t=0.1`}
            preload="none"
            playsInline
            muted
            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Video Indicator & Desktop Hover Quick View */}
        <div className="absolute bottom-1.5 left-1.5 right-1.5 sm:bottom-2.5 sm:left-2.5 sm:right-2.5 flex items-center justify-between pointer-events-none">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/65 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-white">
            <LuPlay className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-white" />
            <span className="hidden sm:inline">Preview</span>
          </span>
          {!isList && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-900 shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
              <span>Quick View</span>
              <LuArrowUpRight className="h-3 w-3 text-blue-600" />
            </span>
          )}
        </div>
      </div>

      {/* Product Content Details */}
      <div
        className={cn(
          "flex flex-1 min-w-0 flex-col justify-between py-0.5 font-sans",
          isList ? "sm:py-1" : "sm:py-0 sm:mt-3 sm:px-1 sm:pb-0.5",
        )}
      >
        <div className="min-w-0">
          {/* Desktop Badges Row */}
          <div className="hidden sm:flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                  categoryMeta.badgeClass,
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    categoryMeta.dotClass,
                  )}
                />
                {categoryMeta.shortLabel}
              </span>
              {isList && product.isNew && (
                <Badge className="px-2 py-0.5 text-[10px] font-bold text-white rounded-full border-0 h-auto bg-gradient-to-r from-blue-600 to-indigo-600">
                  NEW
                </Badge>
              )}
              {isList && product.isPopular && (
                <Badge className="px-2 py-0.5 text-[10px] font-bold text-white rounded-full border-0 h-auto bg-gradient-to-r from-amber-500 to-orange-500">
                  BESTSELLER
                </Badge>
              )}
            </div>

            {isList && (
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => onToggleFavorite(product.id, e)}
                aria-label={
                  isFavorite ? "Remove from favorites" : "Add to favorites"
                }
                className="h-8 w-8 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-blue-600 cursor-pointer"
              >
                <LuHeart
                  className={cn(
                    "h-4 w-4 transition-colors",
                    isFavorite ? "fill-blue-600 text-blue-600" : "text-slate-500",
                  )}
                />
              </Button>
            )}
          </div>

          {/* Mobile Title Row + Heart Toggle */}
          <div className="flex items-start justify-between gap-2 sm:block">
            <div className="min-w-0 flex-1">
              <h3
                className={cn(
                  "sm:mt-2 text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1",
                  isList ? "sm:text-lg" : "sm:text-base",
                )}
              >
                {product.name}
              </h3>
              <p className="sm:hidden text-[11px] font-medium text-slate-500 line-clamp-1 mt-0.5">
                {categoryMeta.label}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => onToggleFavorite(product.id, e)}
              aria-label={
                isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              className={cn(
                "sm:hidden flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer",
                isFavorite
                  ? "border-blue-200 bg-blue-50 text-blue-600"
                  : "border-slate-200 bg-white text-slate-400 hover:text-blue-600",
              )}
            >
              <LuHeart
                className={cn(
                  "h-3.5 w-3.5",
                  isFavorite && "fill-blue-600 text-blue-600",
                )}
              />
            </button>
          </div>

          {/* Description excerpt in List View (Desktop) */}
          {isList && product.description && (
            <p className="hidden sm:block mt-1.5 text-xs text-slate-600 line-clamp-2 max-w-2xl">
              {product.description}
            </p>
          )}

          {/* Desktop Review Stats */}
          <div className="hidden sm:flex mt-1.5 items-center gap-1">
            <LuStar className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-slate-700">
              {product.rating}
            </span>
            <span className="text-xs text-slate-500">
              ({product.reviewsCount} reviews)
            </span>
          </div>
        </div>

        {/* Bottom Price & Action Row */}
        <div
          className={cn(
            "mt-2 sm:mt-3 flex items-end sm:items-center justify-between gap-2 sm:border-t sm:border-slate-100 sm:pt-2.5",
          )}
        >
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span
                className={cn(
                  "font-extrabold text-blue-700 sm:text-slate-900",
                  isList ? "text-base sm:text-xl" : "text-base sm:text-lg",
                )}
              >
                ₹{product.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </span>
            </div>

            {/* Mobile Rating / Highlight */}
            <div className="flex sm:hidden items-center gap-1 mt-0.5 text-[11px] font-semibold text-blue-600">
              <LuThumbsUp className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {product.isPopular
                  ? "Bestseller"
                  : product.isNew
                    ? "New Arrival"
                    : `Rated ${product.rating}`}
              </span>
              <span className="text-slate-400 font-normal">
                ({product.reviewsCount})
              </span>
            </div>
          </div>

          {/* Mobile Quick Action Button */}
          <span
            aria-hidden="true"
            className="sm:hidden flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm group-hover:bg-blue-700 transition-colors"
          >
            <LuPlus className="h-4 w-4 stroke-[2.5]" />
          </span>

          {/* Desktop Explore Cue */}
          <span
            className={cn(
              "hidden sm:inline-flex items-center gap-1 font-semibold text-blue-600 group-hover:underline",
              isList
                ? "rounded-full bg-blue-50 px-3.5 py-1.5 text-xs no-underline group-hover:bg-blue-600 group-hover:text-white transition-colors"
                : "text-[11px]",
            )}
          >
            {isList ? "Watch & Order →" : "Explore →"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(ProductCard);
