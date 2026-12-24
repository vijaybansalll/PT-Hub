"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LuSearch,
  LuSlidersHorizontal,
  LuChevronDown,
  LuCheck,
  LuX,
  LuLayoutGrid,
  LuList,
  LuBookmark,
  LuArrowUpDown,
} from "react-icons/lu";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import { Product } from "@/app/data";

interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  categories: string[];
  sortBy: string;
  setSortBy: (sort: string) => void;
  sortLabels: Record<string, string>;
  products?: Product[];
  totalCount?: number;
  filteredCount?: number;
  activeFiltersCount?: number;
  viewMode?: "card" | "list";
  onViewModeChange?: (mode: "card" | "list") => void;
  onOpenFiltersSheet?: () => void;
  onOpenSaveSearch?: () => void;
  onClearAll?: () => void;
}

export default function FilterBar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  sortBy,
  setSortBy,
  sortLabels,
  products = [],
  totalCount,
  filteredCount,
  activeFiltersCount = 0,
  viewMode = "card",
  onViewModeChange,
  onOpenFiltersSheet,
  onOpenSaveSearch,
  onClearAll,
}: FilterBarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingSuggestions = useMemo(() => {
    if (!normalizedQuery || products.length === 0) return [];
    const results: Product[] = [];
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      if (
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.description.toLowerCase().includes(normalizedQuery) ||
        p.category.toLowerCase().includes(normalizedQuery)
      ) {
        results.push(p);
        if (results.length === 5) break;
      }
    }
    return results;
  }, [products, normalizedQuery]);

  const showSuggestions = isSearchFocused && normalizedQuery.length > 0;

  return (
    <section className="relative z-30 mx-auto w-full max-w-[1440px] px-[var(--gutter)] pt-6 pb-3">
      <div className="flex flex-col gap-3 border-b border-[var(--c-line)] pb-5">
        {/* Mobile Category Row */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((category) => {
            const meta = getCategoryMeta(category);
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "shrink-0 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  isActive
                    ? "border-[#11161e] bg-[#11161e] text-[#f6f5f1]"
                    : "border-[var(--c-line-strong)] bg-white text-[#11161e]",
                )}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Main Control Row */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <LuSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--c-muted)] z-10" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dresses, jewellery, Chinese finds..."
              aria-label="Search products"
              className="pl-10 pr-9 rounded-sm h-10 text-sm bg-white border border-[var(--c-line-strong)] text-[#11161e] placeholder:text-[var(--c-muted)] focus:border-[#2563eb] focus:outline-none w-full transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-sm text-[var(--c-muted)] hover:text-[#11161e] cursor-pointer"
              >
                <LuX className="h-3.5 w-3.5" />
              </button>
            )}

            <AnimatePresence>
              {showSuggestions && (
                <motion.div
                  key="search-suggestions"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0, pointerEvents: "auto" }}
                  exit={{ opacity: 0, y: 4, pointerEvents: "none" }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-sm border border-[var(--c-line-strong)] bg-white p-1.5 shadow-xl max-h-64 overflow-y-auto"
                >
                  {matchingSuggestions.length > 0 ? (
                    matchingSuggestions.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchQuery(product.name);
                          setIsSearchFocused(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2 text-left text-sm text-[#11161e] hover:bg-[#efede6] cursor-pointer transition-colors"
                      >
                        <span className="truncate font-medium">
                          {product.name}
                        </span>
                        <span className="shrink-0 text-xs font-semibold text-[#2563eb] tabular-nums">
                          ₹{product.price.toLocaleString("en-IN")}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="py-3 text-center text-xs text-[var(--c-muted)]">
                      No matches for &ldquo;{searchQuery.trim()}&rdquo;
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {onViewModeChange && (
              <div
                role="group"
                aria-label="Catalog view mode"
                className="hidden sm:inline-flex items-center rounded-sm border border-[var(--c-line-strong)] bg-white p-0.5"
              >
                {(
                  [
                    { id: "card", label: "Grid", icon: LuLayoutGrid },
                    { id: "list", label: "List", icon: LuList },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = viewMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onViewModeChange(id)}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        active
                          ? "bg-[#11161e] text-[#f6f5f1]"
                          : "text-[var(--c-muted)] hover:text-[#11161e]",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden md:inline">{label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Sort Dropdown */}
            <div className="relative flex-1 sm:flex-none">
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-expanded={isDropdownOpen}
                className="flex items-center gap-2 rounded-sm border border-[var(--c-line-strong)] bg-white px-3.5 text-xs font-medium text-[#11161e] hover:border-[#2563eb] transition-colors w-full sm:w-auto justify-between cursor-pointer h-10"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <LuArrowUpDown className="h-3.5 w-3.5 text-[var(--c-muted)] shrink-0" />
                  <span className="hidden sm:inline text-[var(--c-muted)]">
                    Sort:
                  </span>
                  <span className="font-semibold truncate">
                    {sortLabels[sortBy] || "Featured"}
                  </span>
                </span>
                <LuChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-[var(--c-muted)] transition-transform duration-200 shrink-0",
                    isDropdownOpen && "rotate-180",
                  )}
                />
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <>
                    <motion.div
                      key="sort-scrim"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, pointerEvents: "auto" }}
                      exit={{ opacity: 0, pointerEvents: "none" }}
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDropdownOpen(false)}
                    />
                    <motion.div
                      key="sort-menu"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0, pointerEvents: "auto" }}
                      exit={{ opacity: 0, y: 4, pointerEvents: "none" }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-52 origin-top-right rounded-sm border border-[var(--c-line-strong)] bg-white p-1 shadow-xl z-50"
                    >
                      {Object.entries(sortLabels).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setSortBy(key);
                            setIsDropdownOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-sm px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                            sortBy === key
                              ? "bg-[#11161e] text-[#f6f5f1]"
                              : "text-[#11161e] hover:bg-[#efede6]",
                          )}
                        >
                          {label}
                          {sortBy === key && <LuCheck className="h-3.5 w-3.5" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {onOpenFiltersSheet && (
              <button
                type="button"
                onClick={onOpenFiltersSheet}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-sm border px-3.5 h-10 text-xs font-medium transition-colors cursor-pointer shrink-0",
                  activeFiltersCount > 0
                    ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
                    : "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#2563eb]",
                )}
              >
                <LuSlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-sm bg-[#2563eb] px-1 text-[10px] font-bold text-white tabular-nums">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            )}

            {onOpenSaveSearch && (
              <button
                type="button"
                onClick={onOpenSaveSearch}
                className="btn-flood inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#11161e] text-[#f6f5f1] px-4 h-10 text-xs font-semibold cursor-pointer shrink-0 [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
              >
                <LuBookmark className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save search</span>
              </button>
            )}
          </div>
        </div>

        {/* Result counter */}
        {typeof totalCount === "number" && typeof filteredCount === "number" && (
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--c-muted)] pt-1">
            <span className="tabular-nums">
              Showing <strong className="text-[#11161e]">{filteredCount}</strong>{" "}
              of {totalCount} items
            </span>
            {activeFiltersCount > 0 && onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-link font-medium text-[#11161e] cursor-pointer"
              >
                Clear filters ({activeFiltersCount})
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
