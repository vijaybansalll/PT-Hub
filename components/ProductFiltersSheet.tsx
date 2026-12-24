"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LuX, LuSearch, LuRotateCcw, LuStar } from "react-icons/lu";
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
          key="filters-sheet-root"
          className="fixed inset-0 z-[80] flex justify-end pointer-events-none"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Products"
        >
          {/* Backdrop drops pointer events immediately on close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, pointerEvents: "auto" }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: 0.22 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-[#11161e]/55 backdrop-blur-xs"
          />

          {/* Interruptible Spring Slide-over Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0, pointerEvents: "auto" }}
            exit={{ x: "100%", pointerEvents: "none" }}
            transition={{ type: "spring", damping: 34, stiffness: 340, mass: 0.9 }}
            className="relative z-10 flex h-full w-full sm:max-w-md flex-col bg-[#f6f5f1] shadow-2xl border-l border-[var(--c-line)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--c-line)] bg-white px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-normal text-[#11161e] leading-none">
                  Refine catalog
                </h2>
                <p className="text-xs text-[var(--c-muted)] mt-1.5 tabular-nums">
                  {filteredCount} matching items
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--c-line-strong)] bg-white text-[#11161e] hover:bg-[#11161e] hover:text-white transition-colors cursor-pointer"
              >
                <LuX className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Keyword */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#11161e]">
                  Keyword
                </label>
                <div className="relative">
                  <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--c-muted)]" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => onFilterChange("search", e.target.value)}
                    placeholder="Dress, kundan, organizer..."
                    className="h-10 w-full rounded-sm border border-[var(--c-line-strong)] bg-white pl-10 pr-9 text-sm text-[#11161e] placeholder:text-[var(--c-muted)] focus:border-[#2563eb] focus:outline-none"
                  />
                  {filters.search && (
                    <button
                      type="button"
                      onClick={() => onFilterChange("search", "")}
                      aria-label="Clear search keyword"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-sm text-[var(--c-muted)] hover:text-[#11161e] cursor-pointer"
                    >
                      <LuX className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category */}
              <div className="space-y-2.5 border-t border-[var(--c-line)] pt-5">
                <label className="text-xs font-semibold text-[#11161e] block">
                  Collection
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
                          "h-10 rounded-sm border px-3 text-xs font-medium transition-colors cursor-pointer text-left flex items-center gap-2",
                          active
                            ? "border-[#11161e] bg-[#11161e] text-[#f6f5f1]"
                            : "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#2563eb]",
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            active ? "bg-white" : meta.dotClass,
                          )}
                        />
                        {meta.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price */}
              <div className="space-y-3 border-t border-[var(--c-line)] pt-5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#11161e]">
                    Price range
                  </label>
                  <span className="text-xs font-semibold text-[#2563eb] tabular-nums">
                    {formatPriceRangeLabel(filters.minPrice, filters.maxPrice)}
                  </span>
                </div>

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
                          "rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          isSelected
                            ? "border-[#2563eb] bg-[#2563eb] text-white"
                            : "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#2563eb]",
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs text-[var(--c-muted)] mb-1">
                      Min (₹)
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
                      className="h-9 w-full rounded-sm border border-[var(--c-line-strong)] bg-white px-3 text-xs text-[#11161e] tabular-nums focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--c-muted)] mb-1">
                      Max (₹)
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
                      className="h-9 w-full rounded-sm border border-[var(--c-line-strong)] bg-white px-3 text-xs text-[#11161e] tabular-nums focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-2.5 border-t border-[var(--c-line)] pt-5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#11161e]">
                  <LuStar className="h-3.5 w-3.5 fill-[#8b6d43] text-[#8b6d43]" />
                  Minimum rating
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
                          "h-9 rounded-sm border px-3 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "border-[#8b6d43] bg-[#f5efe6] text-[#6d532d]"
                            : "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#8b6d43]",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Highlights */}
              <div className="space-y-2.5 border-t border-[var(--c-line)] pt-5">
                <label className="text-xs font-semibold text-[#11161e] block">
                  Highlights
                </label>
                {[
                  {
                    label: "New arrivals only",
                    checked: filters.newOnly,
                    onToggle: () => onFilterChange("newOnly", !filters.newOnly),
                  },
                  {
                    label: "Bestsellers only",
                    checked: filters.popularOnly,
                    onToggle: () =>
                      onFilterChange("popularOnly", !filters.popularOnly),
                  },
                ].map((toggle) => (
                  <button
                    key={toggle.label}
                    type="button"
                    role="switch"
                    aria-checked={toggle.checked}
                    onClick={toggle.onToggle}
                    className={cn(
                      "w-full flex items-center justify-between rounded-sm border px-4 py-3 transition-colors cursor-pointer",
                      toggle.checked
                        ? "border-[#2563eb] bg-[#eff6ff]"
                        : "border-[var(--c-line-strong)] bg-white hover:border-[#2563eb]",
                    )}
                  >
                    <span className="text-xs font-medium text-[#11161e]">
                      {toggle.label}
                    </span>
                    <span
                      className={cn(
                        "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
                        toggle.checked ? "bg-[#2563eb]" : "bg-[#11161e]/20",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 mt-0.5",
                          toggle.checked ? "translate-x-4.5" : "translate-x-0.5",
                        )}
                      />
                    </span>
                  </button>
                ))}
              </div>

              {/* Sort */}
              <div className="space-y-2.5 border-t border-[var(--c-line)] pt-5">
                <label className="text-xs font-semibold text-[#11161e] block">
                  Sort order
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    Object.entries(SORT_LABELS) as [ProductSortKey, string][]
                  ).map(([key, label]) => {
                    const active = filters.sortBy === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onFilterChange("sortBy", key)}
                        className={cn(
                          "rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer text-left truncate",
                          active
                            ? "border-[#11161e] bg-[#11161e] text-white"
                            : "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#2563eb]",
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-[var(--c-line)] bg-white px-6 py-4 flex items-center gap-3">
              <button
                type="button"
                onClick={onReset}
                className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-sm border border-[var(--c-line-strong)] bg-white text-xs font-semibold text-[#11161e] hover:bg-[#efede6] transition-colors cursor-pointer"
              >
                <LuRotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-[1.6] h-11 rounded-sm bg-[#11161e] text-[#f6f5f1] text-xs font-semibold hover:bg-[#2563eb] transition-colors cursor-pointer tabular-nums"
              >
                Show {filteredCount} items
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
