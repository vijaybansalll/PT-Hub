"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LuX,
  LuSearch,
  LuRotateCcw,
  LuSlidersHorizontal,
  LuSparkles,
  LuTrendingUp,
  LuStar,
  LuLayers,
  LuIndianRupee,
} from "react-icons/lu";
import { cn } from "@/app/utils/cn";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";
import {
  PRICE_PRESETS,
  ProductFilterState,
  RATING_OPTIONS,
  SORT_LABELS,
  ProductSortKey,
  formatPriceRangeLabel,
} from "@/app/utils/productFilters";
import { Button } from "@/components/ui/button";

interface ProductFiltersSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ProductFilterState;
  onFilterChange: <K extends keyof ProductFilterState>(
    key: K,
    value: ProductFilterState[K],
  ) => void;
  onReset: () => void;
  filteredCount: number;
  maxCatalogPrice: number;
}

export default function ProductFiltersSheet({
  open,
  onOpenChange,
  filters,
  onFilterChange,
  onReset,
  filteredCount,
  maxCatalogPrice,
}: ProductFiltersSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onOpenChange]);

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Products"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />

          {/* Slide-over Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="relative z-10 flex h-full w-full sm:max-w-md flex-col bg-white shadow-2xl border-l border-slate-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <LuSlidersHorizontal className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 leading-tight">
                    Filter Products
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Refine by category, price, rating &amp; status
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <LuX className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Keyword Search */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800">
                  Search Keyword
                </label>
                <div className="relative">
                  <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => onFilterChange("search", e.target.value)}
                    placeholder="Dress, kundan, organizer, ID..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                  />
                  {filters.search && (
                    <button
                      type="button"
                      onClick={() => onFilterChange("search", "")}
                      aria-label="Clear search keyword"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
                    >
                      <LuX className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Selection */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <LuLayers className="h-3.5 w-3.5 text-blue-600" />
                  Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORY_LIST.map((cat) => {
                    const meta = getCategoryMeta(cat);
                    const active = filters.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onFilterChange("category", cat)}
                        className={cn(
                          "h-9 rounded-xl border px-3 text-xs font-semibold transition-all cursor-pointer text-left flex items-center gap-2",
                          active
                            ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50/70 hover:border-blue-200",
                        )}
                      >
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            active ? "bg-white" : meta.dotClass,
                          )}
                        />
                        {meta.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <LuIndianRupee className="h-3.5 w-3.5 text-blue-600" />
                    Price Range
                  </label>
                  <span className="text-[11px] font-bold text-blue-700 tabular-nums">
                    {formatPriceRangeLabel(filters.minPrice, filters.maxPrice)}
                  </span>
                </div>

                {/* Preset buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {PRICE_PRESETS.map((preset) => {
                    const isSelected =
                      filters.minPrice === preset.min &&
                      filters.maxPrice === preset.max;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          onFilterChange("minPrice", preset.min);
                          onFilterChange("maxPrice", preset.max);
                        }}
                        className={cn(
                          "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                          isSelected
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:text-slate-900",
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Min / Max Inputs */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      Min Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={maxCatalogPrice}
                      value={filters.minPrice || ""}
                      placeholder="0"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        onFilterChange(
                          "minPrice",
                          Number.isFinite(val) && val > 0 ? val : 0,
                        );
                      }}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      Max Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder={String(maxCatalogPrice || 5000)}
                      value={filters.maxPrice ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        if (!raw) {
                          onFilterChange("maxPrice", null);
                          return;
                        }
                        const val = Number(raw);
                        onFilterChange(
                          "maxPrice",
                          Number.isFinite(val) && val > 0 ? val : null,
                        );
                      }}
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Minimum Rating */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <LuStar className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
                  Minimum Rating
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {RATING_OPTIONS.map((opt) => {
                    const active = filters.minRating === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onFilterChange("minRating", opt.value)}
                        className={cn(
                          "h-9 rounded-xl border px-3 text-xs font-semibold transition-all cursor-pointer",
                          active
                            ? "border-amber-500 bg-amber-50 text-amber-900 shadow-2xs"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status Toggles */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <label className="text-xs font-semibold text-slate-800 block">
                  Highlights
                </label>
                <button
                  type="button"
                  role="switch"
                  aria-checked={filters.newOnly}
                  onClick={() => onFilterChange("newOnly", !filters.newOnly)}
                  className={cn(
                    "w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer",
                    filters.newOnly
                      ? "border-blue-300 bg-blue-50/70"
                      : "border-slate-200 bg-white hover:bg-slate-50",
                  )}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <LuSparkles className="h-4 w-4 text-blue-600" />
                    New Arrivals Only
                  </span>
                  <span
                    className={cn(
                      "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors",
                      filters.newOnly ? "bg-blue-600" : "bg-slate-300",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5",
                        filters.newOnly ? "translate-x-4.5" : "translate-x-0.5",
                      )}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={filters.popularOnly}
                  onClick={() =>
                    onFilterChange("popularOnly", !filters.popularOnly)
                  }
                  className={cn(
                    "w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer",
                    filters.popularOnly
                      ? "border-amber-300 bg-amber-50/70"
                      : "border-slate-200 bg-white hover:bg-slate-50",
                  )}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <LuTrendingUp className="h-4 w-4 text-amber-600" />
                    Bestsellers Only
                  </span>
                  <span
                    className={cn(
                      "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors",
                      filters.popularOnly ? "bg-amber-500" : "bg-slate-300",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5",
                        filters.popularOnly
                          ? "translate-x-4.5"
                          : "translate-x-0.5",
                      )}
                    />
                  </span>
                </button>
              </div>

              {/* Sort Order */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="text-xs font-semibold text-slate-800 block">
                  Sort Order
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.entries(SORT_LABELS) as [ProductSortKey, string][]).map(
                    ([key, label]) => {
                      const active = filters.sortBy === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onFilterChange("sortBy", key)}
                          className={cn(
                            "rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer text-left truncate",
                            active
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                          )}
                        >
                          {label}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={onReset}
                className="flex-1 h-10 rounded-full text-xs font-semibold border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <LuRotateCcw className="h-3.5 w-3.5 mr-1.5" />
                Reset All
              </Button>
              <Button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-[1.5] h-10 rounded-full text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-blue-600/20 cursor-pointer border-0"
              >
                Apply Filters ({filteredCount}{" "}
                {filteredCount === 1 ? "Match" : "Matches"})
              </Button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
