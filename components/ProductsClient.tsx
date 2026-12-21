"use client";

import {
  useState,
  useMemo,
  useDeferredValue,
  useCallback,
  useEffect,
  Suspense,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  LuSearch,
  LuSparkles,
  LuX,
  LuSlidersHorizontal,
  LuRotateCcw,
  LuTrendingUp,
  LuBookmark,
  LuHistory,
} from "react-icons/lu";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import FilterBar from "@/components/FilterBar";
import ProductCard from "@/components/ProductCard";
import FloatingContact from "@/components/FloatingContact";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Product } from "@/app/data";
import { Button } from "@/components/ui/button";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";
import {
  DEFAULT_PRODUCT_FILTERS,
  ProductFilterState,
  ProductSortKey,
  QUICK_SEARCH_PRESETS,
  SORT_LABELS,
  applyProductFilters,
  buildProductFilterQuery,
  countActiveFilters,
  formatPriceRangeLabel,
  parseProductFilterParams,
} from "@/app/utils/productFilters";
import { cn } from "@/app/utils/cn";
import { useFavorites } from "@/app/hooks/useFavorites";
import {
  useSavedSearches,
  type SavedSearchItem,
} from "@/app/hooks/useSavedSearches";
import { useRecentlyViewed } from "@/app/hooks/useRecentlyViewed";
import { handleBuyNow } from "@/app/utils/checkout";

const ProductModal = dynamic(() => import("@/components/ProductModal"), {
  ssr: false,
});

const ProductFiltersSheet = dynamic(
  () => import("@/components/ProductFiltersSheet"),
  { ssr: false },
);

const SaveSearchDialog = dynamic(
  () => import("@/components/SaveSearchDialog"),
  { ssr: false },
);

const CATEGORY_BACKDROPS: Record<string, string> = {
  All: "/assets/images/bg-hero.jpg",
  Dresses: "/assets/images/bg-dresses.jpg",
  Jewellery: "/assets/images/bg-jewellery.jpg",
  Utilities: "/assets/images/bg-chinese-finds.jpg",
};

const PAGE_SIZE_OPTIONS = [12, 16, 24, 32];

interface ActiveChip {
  id: string;
  label: string;
  onRemove: () => void;
}

interface ProductsClientProps {
  initialProducts: Product[];
  footerSlot?: React.ReactNode;
}

function ProductsContent({ initialProducts, footerSlot }: ProductsClientProps) {
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const [filterState, setFilterState] = useState<{
    sourceParams: string;
    filters: ProductFilterState;
  }>(() => ({
    sourceParams: paramsKey,
    filters: parseProductFilterParams(searchParams),
  }));

  // Reset from URL only when navigation changes searchParams externally
  const filters =
    filterState.sourceParams === paramsKey
      ? filterState.filters
      : parseProductFilterParams(searchParams);

  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [saveSearchOpen, setSaveSearchOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(16);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const deferredSearch = useDeferredValue(filters.search);
  const { favorites, favoriteSet, toggleFavorite } =
    useFavorites(initialProducts);
  const { savedSearches, saveSearch, deleteSavedSearch } = useSavedSearches();
  const { recentProducts, recordViewed, clearRecentlyViewed } =
    useRecentlyViewed(initialProducts);

  const updateFilters = useCallback(
    (updater: (prev: ProductFilterState) => ProductFilterState) => {
      setFilterState((prev) => {
        const current =
          prev.sourceParams === paramsKey
            ? prev.filters
            : parseProductFilterParams(searchParams);
        const nextFilters = updater(current);
        return { sourceParams: paramsKey, filters: nextFilters };
      });
      setCurrentPage(1);
    },
    [paramsKey, searchParams],
  );

  // Sync active filters to URL for shareable catalog links
  useEffect(() => {
    if (typeof window === "undefined") return;
    const query = buildProductFilterQuery(filters);
    const nextUrl = query ? `/products?${query}` : "/products";
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [filters]);

  const handleFilterChange = useCallback(
    <K extends keyof ProductFilterState>(
      key: K,
      value: ProductFilterState[K],
    ) => {
      updateFilters((prev) => ({ ...prev, [key]: value }));
    },
    [updateFilters],
  );

  const handleResetFilters = useCallback(() => {
    updateFilters(() => ({ ...DEFAULT_PRODUCT_FILTERS }));
  }, [updateFilters]);

  const handleCategoryChange = useCallback(
    (category: string) => handleFilterChange("category", category),
    [handleFilterChange],
  );

  const handleSearchChange = useCallback(
    (query: string) => handleFilterChange("search", query),
    [handleFilterChange],
  );

  const handleSortChange = useCallback(
    (sort: string) => handleFilterChange("sortBy", sort as ProductSortKey),
    [handleFilterChange],
  );

  const handleSelectProduct = useCallback(
    (product: Product) => {
      recordViewed(product.id);
      setSelectedProduct(product);
    },
    [recordViewed],
  );

  const handleApplySavedSearch = useCallback(
    (item: SavedSearchItem) => {
      updateFilters(() => ({ ...item.filters }));
      toast.success(`Applied "${item.name}"`);
    },
    [updateFilters],
  );

  const handleSaveCurrentSearch = useCallback(
    (name: string) => {
      saveSearch(name, filters);
      toast.success(`Saved search "${name}"`);
    },
    [saveSearch, filters],
  );

  const applyPreset = useCallback(
    (presetId: string) => {
      updateFilters((prev) => {
        switch (presetId) {
          case "new-arrivals":
            return { ...prev, newOnly: !prev.newOnly };
          case "bestsellers":
            return { ...prev, popularOnly: !prev.popularOnly };
          case "under-499":
            return {
              ...prev,
              minPrice: 0,
              maxPrice: prev.maxPrice === 499 ? null : 499,
            };
          case "budget-999":
            return {
              ...prev,
              minPrice: 0,
              maxPrice: prev.maxPrice === 999 ? null : 999,
            };
          case "top-rated":
            return {
              ...prev,
              minRating: prev.minRating === 4.5 ? 0 : 4.5,
            };
          default:
            return prev;
        }
      });
    },
    [updateFilters],
  );

  const isPresetActive = (presetId: string): boolean => {
    switch (presetId) {
      case "new-arrivals":
        return filters.newOnly;
      case "bestsellers":
        return filters.popularOnly;
      case "under-499":
        return filters.minPrice === 0 && filters.maxPrice === 499;
      case "budget-999":
        return filters.minPrice === 0 && filters.maxPrice === 999;
      case "top-rated":
        return filters.minRating === 4.5;
      default:
        return false;
    }
  };

  const maxCatalogPrice = useMemo(() => {
    let max = 1000;
    for (let i = 0; i < initialProducts.length; i++) {
      if (initialProducts[i].price > max) max = initialProducts[i].price;
    }
    return Math.ceil(max / 100) * 100;
  }, [initialProducts]);

  const effectiveFilters = useMemo(
    () => ({ ...filters, search: deferredSearch }),
    [filters, deferredSearch],
  );

  const filteredProducts = useMemo(
    () => applyProductFilters(initialProducts, effectiveFilters),
    [initialProducts, effectiveFilters],
  );

  const activeFiltersCount = useMemo(
    () => countActiveFilters(filters, true),
    [filters],
  );

  const activeChips = useMemo<ActiveChip[]>(() => {
    const chips: ActiveChip[] = [];

    if (filters.category !== "All") {
      const meta = getCategoryMeta(filters.category);
      chips.push({
        id: "category",
        label: meta.shortLabel,
        onRemove: () => handleFilterChange("category", "All"),
      });
    }
    if (filters.search.trim()) {
      chips.push({
        id: "search",
        label: `"${filters.search.trim()}"`,
        onRemove: () => handleFilterChange("search", ""),
      });
    }
    if (filters.minPrice > 0 || filters.maxPrice !== null) {
      chips.push({
        id: "price",
        label: formatPriceRangeLabel(filters.minPrice, filters.maxPrice),
        onRemove: () =>
          updateFilters((prev) => ({ ...prev, minPrice: 0, maxPrice: null })),
      });
    }
    if (filters.minRating > 0) {
      chips.push({
        id: "rating",
        label: `${filters.minRating}★ & up`,
        onRemove: () => handleFilterChange("minRating", 0),
      });
    }
    if (filters.newOnly) {
      chips.push({
        id: "newOnly",
        label: "New Arrivals",
        onRemove: () => handleFilterChange("newOnly", false),
      });
    }
    if (filters.popularOnly) {
      chips.push({
        id: "popularOnly",
        label: "Bestsellers",
        onRemove: () => handleFilterChange("popularOnly", false),
      });
    }
    if (filters.sortBy !== "default") {
      chips.push({
        id: "sort",
        label: `Sort: ${SORT_LABELS[filters.sortBy]}`,
        onRemove: () => handleFilterChange("sortBy", "default"),
      });
    }

    return chips;
  }, [filters, handleFilterChange, updateFilters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safePage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, safePage, itemsPerPage]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (safePage <= 3) return [1, 2, 3, "...", totalPages] as const;
    if (safePage >= totalPages - 2) {
      return [1, "...", totalPages - 2, totalPages - 1, totalPages] as const;
    }
    return [1, "...", safePage, "...", totalPages] as const;
  }, [totalPages, safePage]);

  const activeMeta = getCategoryMeta(filters.category);
  const backdropSrc =
    CATEGORY_BACKDROPS[filters.category] || "/assets/images/bg-hero.jpg";

  const canWidenPrice = filters.minPrice > 0 || filters.maxPrice !== null;
  const canRelaxFilters =
    filters.minRating > 0 ||
    filters.newOnly ||
    filters.popularOnly ||
    filters.category !== "All";

  const handleCloseModal = useCallback(() => setSelectedProduct(null), []);

  const handleToggleSelectedFavorite = useCallback(() => {
    if (selectedProduct) {
      toggleFavorite(selectedProduct.id);
    }
  }, [selectedProduct, toggleFavorite]);

  const handleBuySelected = useCallback(() => {
    if (selectedProduct) {
      handleBuyNow(selectedProduct, () => setSelectedProduct(null));
    }
  }, [selectedProduct]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 font-sans flex flex-col animate-fade-in">
      <Navbar
        selectedCategory={filters.category}
        setSelectedCategory={handleCategoryChange}
        categories={CATEGORY_LIST}
        favoritesCount={favorites.length}
      />

      {/* Contextual Category Hero Header */}
      <section className="relative overflow-hidden pt-5 pb-4 sm:pt-14 sm:pb-10 border-b border-blue-100/80">
        <div className="pointer-events-none absolute inset-0 -z-20">
          <Image
            src={backdropSrc}
            alt={activeMeta.label}
            fill
            priority
            quality={70}
            sizes="100vw"
            className="object-cover object-center opacity-45"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/85 via-blue-50/80 to-slate-50/95" />

        <div className="mx-auto max-w-3xl px-3.5 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-blue-700 border border-blue-200/80 shadow-2xs mb-2 sm:mb-3">
            <LuSparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600" />
            <span>{activeMeta.tagline}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-5xl font-bold tracking-tight text-slate-900">
            {activeMeta.label}
          </h1>
          <p className="mt-1.5 sm:mt-2 max-w-xl text-xs sm:text-sm md:text-base text-slate-600 mx-auto">
            {activeMeta.description}
          </p>
        </div>
      </section>

      <FilterBar
        searchQuery={filters.search}
        setSearchQuery={handleSearchChange}
        selectedCategory={filters.category}
        setSelectedCategory={handleCategoryChange}
        categories={CATEGORY_LIST}
        sortBy={filters.sortBy}
        setSortBy={handleSortChange}
        sortLabels={SORT_LABELS}
        products={initialProducts}
        totalCount={initialProducts.length}
        filteredCount={filteredProducts.length}
        activeFiltersCount={activeFiltersCount}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenFiltersSheet={() => setFilterSheetOpen(true)}
        onOpenSaveSearch={() => setSaveSearchOpen(true)}
        onClearAll={handleResetFilters}
      />

      {/* Quick Presets, Saved Searches & Active Filter Chips */}
      <div className="mx-auto w-full max-w-7xl px-3.5 sm:px-6 lg:px-8 space-y-2.5 pt-1 pb-2">
        {/* Preset Pills */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            <LuSparkles className="h-3 w-3 text-blue-600" />
            Quick:
          </span>
          {QUICK_SEARCH_PRESETS.map((preset) => {
            const active = isPresetActive(preset.id);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer",
                  active
                    ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Saved Searches Row */}
        {savedSearches.length > 0 && (
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
              <LuBookmark className="h-3 w-3 text-indigo-500" />
              Saved:
            </span>
            {savedSearches.map((item) => (
              <span
                key={item.id}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-indigo-200/80 bg-indigo-50/70 pl-2.5 pr-1 py-0.5 text-[11px] font-semibold text-indigo-800"
              >
                <button
                  type="button"
                  onClick={() => handleApplySavedSearch(item)}
                  className="hover:underline cursor-pointer"
                >
                  {item.name}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedSearch(item.id)}
                  aria-label={`Remove saved search ${item.name}`}
                  className="flex h-4.5 w-4.5 items-center justify-center rounded-full text-indigo-500 hover:bg-indigo-200/70 cursor-pointer"
                >
                  <LuX className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-1.5 pt-0.5"
            aria-label="Active filters"
          >
            <span className="mr-1 text-[11px] font-medium text-slate-500">
              Active:
            </span>
            {activeChips.map((chip) => (
              <span
                key={chip.id}
                className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50/80 py-0.5 pl-2.5 pr-1 text-[11px] font-semibold text-blue-800"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Remove filter ${chip.label}`}
                  className="flex h-4.5 w-4.5 items-center justify-center rounded-full text-blue-600 hover:bg-blue-200/70 cursor-pointer"
                >
                  <LuX className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700 cursor-pointer"
            >
              <LuSlidersHorizontal className="h-3 w-3" />
              Adjust
            </button>
          </div>
        )}
      </div>

      <main className="relative z-0 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-3 sm:py-5 md:py-6 flex-grow w-full">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center rounded-3xl border border-dashed border-blue-200 bg-white/85 px-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-4 border border-blue-200/70">
              <LuSearch className="h-8 w-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              No matching finds
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-md">
              We couldn&apos;t find any products matching your current filters
              {filters.search.trim() ? ` for "${filters.search.trim()}"` : ""}.
              Try one of these quick adjustments:
            </p>

            {/* Smart Recovery Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {canWidenPrice && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    updateFilters((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice:
                        prev.maxPrice !== null
                          ? Math.round(prev.maxPrice * 1.25)
                          : null,
                    }))
                  }
                  className="h-9 rounded-full px-4 text-xs font-semibold border-slate-200 bg-white hover:bg-blue-50 cursor-pointer"
                >
                  <LuTrendingUp className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  Widen Price (+25%)
                </Button>
              )}

              {canRelaxFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    updateFilters((prev) => ({
                      ...prev,
                      category: "All",
                      minRating: 0,
                      newOnly: false,
                      popularOnly: false,
                    }))
                  }
                  className="h-9 rounded-full px-4 text-xs font-semibold border-slate-200 bg-white hover:bg-blue-50 cursor-pointer"
                >
                  <LuSlidersHorizontal className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  Relax Filters
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={() => setSaveSearchOpen(true)}
                className="h-9 rounded-full px-4 text-xs font-semibold border-slate-200 bg-white hover:bg-blue-50 cursor-pointer"
              >
                <LuBookmark className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                Save Search
              </Button>

              <Button
                type="button"
                onClick={handleResetFilters}
                className="h-9 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 text-xs font-bold text-white hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer border-0 shadow-md shadow-blue-600/20"
              >
                <LuRotateCcw className="h-3.5 w-3.5 mr-1.5" />
                Reset All Filters
              </Button>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              viewMode === "list"
                ? "grid grid-cols-1 gap-3 sm:gap-4"
                : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 xl:gap-8",
            )}
          >
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={favoriteSet.has(product.id)}
                onToggleFavorite={toggleFavorite}
                onSelect={handleSelectProduct}
                layout={viewMode}
              />
            ))}
          </div>
        )}

        {/* Pagination Footer with Page Size Selector */}
        {filteredProducts.length > 0 && (
          <div className="mt-8 md:mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/80 pt-6 md:pt-8 font-sans">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span>Items per page:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Items per page"
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            {totalPages > 1 && (
              <Pagination className="w-auto mx-0">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (safePage > 1) {
                          setCurrentPage(safePage - 1);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                      }}
                      className={cn(
                        safePage === 1 && "pointer-events-none opacity-40",
                      )}
                    />
                  </PaginationItem>

                  <div className="hidden sm:flex items-center gap-1">
                    {pageNumbers.map((page, idx) =>
                      page === "..." ? (
                        <PaginationItem key={`ellipsis-${idx}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            isActive={safePage === page}
                            onClick={(e) => {
                              e.preventDefault();
                              setCurrentPage(page);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}
                  </div>

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (safePage < totalPages) {
                          setCurrentPage(safePage + 1);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                      }}
                      className={cn(
                        safePage === totalPages &&
                          "pointer-events-none opacity-40",
                      )}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}

            <span className="text-xs text-slate-500 font-medium">
              Showing {(safePage - 1) * itemsPerPage + 1} –{" "}
              {Math.min(safePage * itemsPerPage, filteredProducts.length)} of{" "}
              {filteredProducts.length}
            </span>
          </div>
        )}

        {/* Recently Viewed Section */}
        {recentProducts.length > 0 && (
          <section className="mt-10 sm:mt-14 border-t border-slate-200/80 pt-7 sm:pt-10">
            <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200/60">
                  <LuHistory className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900">
                    Recently Viewed
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500">
                    Pick up right where you left off
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="text-xs font-semibold text-slate-500 hover:text-blue-600 cursor-pointer"
              >
                Clear history
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {recentProducts.slice(0, 4).map((product) => (
                <ProductCard
                  key={`recent-${product.id}`}
                  product={product}
                  isFavorite={favoriteSet.has(product.id)}
                  onToggleFavorite={toggleFavorite}
                  onSelect={handleSelectProduct}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {filterSheetOpen && (
        <ProductFiltersSheet
          open={filterSheetOpen}
          onOpenChange={setFilterSheetOpen}
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
          filteredCount={filteredProducts.length}
          maxCatalogPrice={maxCatalogPrice}
        />
      )}

      {saveSearchOpen && (
        <SaveSearchDialog
          open={saveSearchOpen}
          onOpenChange={setSaveSearchOpen}
          filters={filters}
          savedSearches={savedSearches}
          onSave={handleSaveCurrentSearch}
          onApply={handleApplySavedSearch}
          onDelete={deleteSavedSearch}
        />
      )}

      <ProductModal
        product={selectedProduct}
        onClose={handleCloseModal}
        isFavorite={
          selectedProduct ? favoriteSet.has(selectedProduct.id) : false
        }
        onToggleFavorite={handleToggleSelectedFavorite}
        onBuyNow={handleBuySelected}
      />

      {footerSlot}
      <FloatingContact />
    </div>
  );
}

export default function ProductsClient(props: ProductsClientProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      }
    >
      <ProductsContent {...props} />
    </Suspense>
  );
}
