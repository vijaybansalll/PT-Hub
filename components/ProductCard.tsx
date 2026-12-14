"use client";

import { memo } from "react";
import { LuHeart, LuStar, LuPlay, LuArrowUpRight } from "react-icons/lu";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onSelect: (product: Product) => void;
}

function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: ProductCardProps) {
  const categoryMeta = getCategoryMeta(product.category);

  return (
    <div
      onClick={() => onSelect(product)}
      className="group inflected-card relative isolate z-0 flex flex-col justify-between overflow-hidden border border-slate-200/80 bg-white p-2 sm:p-3.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-950/10 cursor-pointer transition-all duration-300"
    >
      {/* Top Left Status Badges */}
      <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10 flex flex-col gap-1 font-sans pointer-events-none">
        {product.isNew ? (
          <Badge className="px-1.5 sm:px-2.5 py-0.5 text-[8px] sm:text-[10px] font-bold text-white shadow-sm rounded-full tracking-wider border-0 h-auto bg-gradient-to-r from-blue-600 to-indigo-600">
            NEW
          </Badge>
        ) : null}
        {product.isPopular ? (
          <Badge className="px-1.5 sm:px-2.5 py-0.5 text-[8px] sm:text-[10px] font-bold text-white shadow-sm rounded-full tracking-wider border-0 h-auto bg-gradient-to-r from-amber-500 to-orange-500">
            BESTSELLER
          </Badge>
        ) : null}
      </div>

      {/* Heart Favourites Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={(e) => onToggleFavorite(product.id, e)}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 border border-slate-200/80 text-slate-500 hover:text-blue-600 shadow-sm hover:scale-110 active:scale-95 transition-all cursor-pointer"
      >
        <LuHeart
          className={cn(
            "h-3.5 w-3.5 sm:h-4.5 sm:w-4.5 transition-colors",
            isFavorite ? "fill-blue-600 text-blue-600" : "text-slate-500",
          )}
        />
      </Button>

      {/* Media Preview Area */}
      <div className="inflected-card-inner shrink-0 aspect-square w-full bg-blue-50/50">
        <div className="inflected-box">
          <div className="inflected-img-box">
            <video
              src={`${product.video}#t=0.1`}
              preload="metadata"
              playsInline
              muted
              className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Subtle Video Indicator & Hover Quick View */}
            <div className="absolute bottom-2 left-2 right-2 sm:bottom-2.5 sm:left-2.5 sm:right-2.5 flex items-center justify-between pointer-events-none">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/65 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-white">
                <LuPlay className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-white" />
                <span>Preview</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-900 shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                <span>Quick View</span>
                <LuArrowUpRight className="h-3 w-3 text-blue-600" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="mt-2 sm:mt-3 flex flex-1 flex-col px-0.5 sm:px-1 pb-0.5 justify-between font-sans min-w-0">
        <div className="min-w-0">
          <span
            className={cn(
              "inline-flex items-center gap-1 sm:gap-1.5 rounded-full border px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[11px] font-semibold",
              categoryMeta.badgeClass,
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", categoryMeta.dotClass)} />
            {categoryMeta.shortLabel}
          </span>

          <h3 className="mt-1.5 sm:mt-2 text-xs sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
            {product.name}
          </h3>

          {/* Review Stats */}
          <div className="mt-0.5 sm:mt-1 flex items-center gap-1">
            <LuStar className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-[10px] sm:text-xs font-bold text-slate-700">
              {product.rating}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500">
              ({product.reviewsCount})
            </span>
          </div>
        </div>

        {/* Footer Area with Price */}
        <div className="mt-2 sm:mt-3 flex items-center justify-between border-t border-slate-100 pt-1.5 sm:pt-2.5">
          <span className="text-sm sm:text-lg font-extrabold text-slate-900">
            ₹{product.price.toFixed(2)}
          </span>
          <span className="text-[10px] sm:text-[11px] font-semibold text-blue-600 group-hover:underline">
            Explore →
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(ProductCard);
