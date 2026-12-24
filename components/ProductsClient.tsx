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
        return { sourceParams: paramsKey, filters: updater(current) };
      });
      setCurrentPage(1);
    },
    [paramsKey, searchParams],
  );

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
      toast.success(`Applied "${item.name}".`);
    },
    [updateFilters],
  );

  const handleSaveCurrentSearch = useCallback(
    (name: string) => {
      saveSearch(name, filters);
      toast.success(`Saved search "${name}".`);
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
    <div className="min-h-screen bg-[var(--c-bg)] text-[var(--c-fg)] font-sans flex flex-col">
      <Navbar
        selectedCategory={filters.category}
        setSelectedCategory={handleCategoryChange}
        categories={CATEGORY_LIST}
        favoritesCount={favorites.length}
      />

      {/* Editorial Collection Header */}
      <section className="relative overflow-hidden border-b border-[var(--c-line)] bg-[#efede6]">
        <div className="mx-auto max-w-[1440px] px-[var(--gutter)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 py-10 sm:py-14 lg:py-16">
            <h1 className="font-display text-[clamp(2.4rem,5vw,4.5rem)] font-normal leading-[0.96] tracking-[-0.03em] text-[#11161e]">
              {activeMeta.label}
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[var(--c-muted)] leading-relaxed">
              {activeMeta.description}
            </p>
          </div>

          <div className="hidden lg:block lg:col-span-5 relative h-52 overflow-hidden rounded-t-sm">
            <Image
              src={activeMeta.image}
              alt={activeMeta.label}
              fill
              loading="eager"
              fetchPriority="high"
              quality={75}
              sizes="42vw"
              className="object-cover object-center transition-all duration-500"
            />
          </div>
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

      {/* Quick Presets, Saved Searches & Active Chips */}
      <div className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] space-y-2.5 pt-1 pb-4">
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {QUICK_SEARCH_PRESETS.map((preset) => {
            const active = isPresetActive(preset.id);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={cn(
                  "shrink-0 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                    : "border-[var(--c-line)] bg-white text-[#11161e] hover:border-[#2563eb]",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {savedSearches.length > 0 && (
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--c-muted)] mr-1">
              <LuBookmark className="h-3.5 w-3.5 text-[#2563eb]" />
              Saved:
            </span>
            {savedSearches.map((item) => (
              <span
                key={item.id}
                className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#bfdbfe] bg-[#eff6ff] pl-2.5 pr-1 py-1 text-xs font-medium text-[#1d4ed8]"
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
                  className="flex h-4.5 w-4.5 items-center justify-center rounded-sm text-[#1d4ed8] hover:bg-white/60 cursor-pointer"
                >
                  <LuX className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {activeChips.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-1.5 pt-0.5"
            aria-label="Active filters"
          >
            {activeChips.map((chip) => (
              <span
                key={chip.id}
                className="inline-flex items-center gap-1 rounded-sm border border-[#11161e]/15 bg-[#efede6] py-1 pl-2.5 pr-1 text-xs font-medium text-[#11161e]"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Remove filter ${chip.label}`}
                  className="flex h-4.5 w-4.5 items-center justify-center rounded-sm text-[var(--c-muted)] hover:bg-white hover:text-[#11161e] cursor-pointer"
                >
                  <LuX className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              className="inline-flex items-center gap-1 rounded-sm border border-[var(--c-line-strong)] bg-white px-2.5 py-1 text-xs font-medium text-[#11161e] hover:border-[#2563eb] cursor-pointer"
            >
              <LuSlidersHorizontal className="h-3 w-3" />
              Adjust
            </button>
          </div>
        )}
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] pb-16 sm:pb-24 flex-grow"
      >
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-md border border-dashed border-[var(--c-line-strong)] bg-white/75 px-6">
            <LuSearch className="h-8 w-8 text-[var(--c-muted)] mb-4" />
            <h2 className="font-display text-3xl font-normal text-[#11161e]">
              No matching finds.
            </h2>
            <p className="mt-2 text-sm text-[var(--c-muted)] max-w-md leading-relaxed">
              Nothing matches your current filters
              {filters.search.trim() ? ` for "${filters.search.trim()}"` : ""}.
              Try widening your price range or clearing filters.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {canWidenPrice && (
                <button
                  type="button"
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
                  className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-[var(--c-line-strong)] bg-white px-4 text-xs font-medium text-[#11161e] hover:border-[#2563eb] cursor-pointer"
                >
                  <LuTrendingUp className="h-3.5 w-3.5" />
                  Widen price (+25%)
                </button>
              )}

              {canRelaxFilters && (
                <button
                  type="button"
                  onClick={() =>
                    updateFilters((prev) => ({
                      ...prev,
                      category: "All",
                      minRating: 0,
                      newOnly: false,
                      popularOnly: false,
                    }))
                  }
                  className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-[var(--c-line-strong)] bg-white px-4 text-xs font-medium text-[#11161e] hover:border-[#2563eb] cursor-pointer"
                >
                  <LuSlidersHorizontal className="h-3.5 w-3.5" />
                  Relax filters
                </button>
              )}

              <button
                type="button"
                onClick={() => setSaveSearchOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-[var(--c-line-strong)] bg-white px-4 text-xs font-medium text-[#11161e] hover:border-[#2563eb] cursor-pointer"
              >
                <LuBookmark className="h-3.5 w-3.5" />
                Save search
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="btn-flood inline-flex h-10 items-center gap-1.5 rounded-sm bg-[#11161e] px-5 text-xs font-semibold text-[#f6f5f1] cursor-pointer [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
              >
                <LuRotateCcw className="h-3.5 w-3.5" />
                Reset all
              </button>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              viewMode === "list"
                ? "grid grid-cols-1 gap-4"
                : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6",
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

        {/* Pagination */}
        {filteredProducts.length > 0 && (
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--c-line)] pt-7">
            <div className="flex items-center gap-2 text-xs text-[var(--c-muted)]">
              <span>Per page:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Items per page"
                className="h-9 rounded-sm border border-[var(--c-line-strong)] bg-white px-2.5 text-xs font-semibold text-[#11161e] focus:border-[#2563eb] focus:outline-none cursor-pointer tabular-nums"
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

            <span className="text-xs text-[var(--c-muted)] tabular-nums">
              {(safePage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(safePage * itemsPerPage, filteredProducts.length)} of{" "}
              {filteredProducts.length}
            </span>
          </div>
        )}

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <section className="mt-16 border-t border-[var(--c-line)] pt-10">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <LuHistory className="h-4.5 w-4.5 text-[#2563eb]" />
                <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#11161e]">
                  Recently viewed
                </h2>
              </div>
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="inline-link text-xs font-medium text-[#11161e] cursor-pointer"
              >
                Clear history
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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

      {/* Always mounted so AnimatePresence exit & mid-flight reversal work cleanly */}
      <ProductFiltersSheet
        open={filterSheetOpen}
        onOpenChange={setFilterSheetOpen}
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        filteredCount={filteredProducts.length}
        maxCatalogPrice={maxCatalogPrice}
      />

      <SaveSearchDialog
        open={saveSearchOpen}
        onOpenChange={setSaveSearchOpen}
        filters={filters}
        savedSearches={savedSearches}
        onSave={handleSaveCurrentSearch}
        onApply={handleApplySavedSearch}
        onDelete={deleteSavedSearch}
      />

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
        <div className="min-h-screen flex items-center justify-center bg-[var(--c-bg)]">
          <div className="h-8 w-8 rounded-full border-2 border-[#11161e]/20 border-t-[#2563eb] animate-spin" />
        </div>
      }
    >
      <ProductsContent {...props} />
    </Suspense>
  );
}
