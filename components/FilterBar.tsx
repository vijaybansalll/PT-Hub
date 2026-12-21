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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    <section className="relative z-30 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-2">
      <div className="flex flex-col gap-2.5 sm:gap-3 rounded-2xl border border-slate-200/85 bg-white/95 backdrop-blur-md p-2.5 sm:p-4 shadow-sm">
        {/* Top Row: Mobile Category Pills */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none w-full">
          <Tabs
            value={selectedCategory}
            onValueChange={setSelectedCategory}
            className="w-full"
          >
            <TabsList className="bg-slate-100 p-0.5 rounded-full border border-slate-200/70 flex gap-0.5 w-fit">
              {categories.map((category) => {
                const meta = getCategoryMeta(category);
                const isActive = selectedCategory === category;
                return (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className={cn(
                      "px-3 py-1 text-[11px] font-semibold rounded-full transition-all cursor-pointer",
                      "data-active:bg-gradient-to-r data-active:from-blue-600 data-active:to-indigo-600 data-active:text-white data-active:shadow-sm",
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900",
                    )}
                  >
                    {meta.shortLabel}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>

        {/* Main Control Row */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input with Live Autocomplete */}
          <div className="relative flex-1 lg:max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 z-10">
              <LuSearch className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dresses, jewellery, Chinese finds, or ID..."
              aria-label="Search products"
              className="pl-9 sm:pl-10 pr-9 py-2 rounded-full h-9 sm:h-10 text-xs sm:text-sm bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-full transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/80 hover:text-slate-700 cursor-pointer"
              >
                <LuX className="h-3.5 w-3.5" />
              </button>
            )}

            <AnimatePresence>
              {showSuggestions && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl max-h-64 overflow-y-auto"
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
                        className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs sm:text-sm text-slate-800 hover:bg-blue-50 cursor-pointer transition-colors"
                      >
                        <span className="truncate font-medium">
                          {product.name}
                        </span>
                        <span className="shrink-0 text-[11px] font-bold text-blue-600">
                          ₹{product.price.toLocaleString("en-IN")}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="py-3 text-center text-xs text-slate-400">
                      No quick matches for &quot;{searchQuery.trim()}&quot;
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Controls: View Switcher + Sort + Filters + Save Search */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Desktop Card / List Toggle */}
            {onViewModeChange && (
              <div
                role="group"
                aria-label="Catalog view mode"
                className="hidden sm:inline-flex items-center rounded-full border border-slate-200 bg-slate-100/80 p-0.5"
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
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                        active
                          ? "bg-white text-blue-700 shadow-xs"
                          : "text-slate-500 hover:text-slate-800",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden md:inline">{label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Sorting Dropdown */}
            <div className="relative flex-1 sm:flex-none">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs hover:bg-blue-50/70 transition-all w-full sm:w-auto justify-between cursor-pointer h-9 sm:h-10"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <LuArrowUpDown className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                  <span className="hidden sm:inline text-slate-500">Sort:</span>
                  <span className="text-slate-900 font-bold truncate">
                    {sortLabels[sortBy] || "Featured"}
                  </span>
                </span>
                <LuChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-slate-500 transition-transform duration-200 shrink-0",
                    isDropdownOpen && "rotate-180",
                  )}
                />
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDropdownOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-56 origin-top-right rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 z-50 focus:outline-none"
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
                            "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                            sortBy === key
                              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                              : "text-slate-700 hover:bg-blue-50",
                          )}
                        >
                          {label}
                          {sortBy === key && <LuCheck className="h-4 w-4" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Filters Drawer Trigger */}
            {onOpenFiltersSheet && (
              <button
                type="button"
                onClick={onOpenFiltersSheet}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 h-9 sm:h-10 text-xs font-semibold transition-all cursor-pointer shrink-0",
                  activeFiltersCount > 0
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50/70",
                )}
              >
                <LuSlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            )}

            {/* Save Search Trigger */}
            {onOpenSaveSearch && (
              <button
                type="button"
                onClick={onOpenSaveSearch}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-3.5 h-9 sm:h-10 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition-all cursor-pointer shrink-0"
              >
                <LuBookmark className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save Search</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-row: Live Result Counter & Quick Clear */}
        {typeof totalCount === "number" && typeof filteredCount === "number" && (
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] sm:text-xs text-slate-500">
            <span>
              Showing{" "}
              <strong className="font-bold text-slate-900">
                {filteredCount}
              </strong>{" "}
              of {totalCount} items
            </span>
            {activeFiltersCount > 0 && onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                className="font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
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
