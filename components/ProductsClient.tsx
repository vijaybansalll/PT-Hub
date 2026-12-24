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
  LuSlidersHorizontal,
  LuRotateCcw,
  LuTrendingUp,
  LuBookmark,
  LuHistory,
} from "react-icons/lu";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import FilterBar from "@/components/FilterBar";
import StaggerTitle from "@/components/StaggerTitle";
import FloatingContact from "@/components/FloatingContact";
import ProductGrid from "@/components/shared/ProductGrid";
import EmptyState from "@/components/shared/EmptyState";
import ProductActiveFilters, {
  type ActiveChip,
} from "@/components/products/ProductActiveFilters";
import CatalogPagination from "@/components/products/CatalogPagination";
import { Product } from "@/app/data";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";
import {
  DEFAULT_PRODUCT_FILTERS,
  ProductFilterState,
  ProductSortKey,
  SORT_LABELS,
  applyProductFilters,
  buildProductFilterQuery,
  countActiveFilters,
  formatPriceRangeLabel,
  parseProductFilterParams,
} from "@/app/utils/productFilters";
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
            return { ...prev, minRating: prev.minRating === 4.5 ? 0 : 4.5 };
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
      chips.push({
        id: "category",
        label: getCategoryMeta(filters.category).shortLabel,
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

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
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
    if (selectedProduct) toggleFavorite(selectedProduct.id);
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

      <section className="relative overflow-hidden border-b border-[var(--c-line)] bg-[#efede6]">
        <div className="mx-auto max-w-[1440px] px-[var(--gutter)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 py-10 sm:py-14 lg:py-16">
            <StaggerTitle
              key={activeMeta.key}
              as="h1"
              immediate
              text={activeMeta.label}
              className="font-display text-[clamp(2.4rem,5vw,4.5rem)] font-normal leading-[0.96] tracking-[-0.03em] text-[#11161e]"
            />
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

      <ProductActiveFilters
        isPresetActive={isPresetActive}
        onApplyPreset={applyPreset}
        savedSearches={savedSearches}
        onApplySavedSearch={handleApplySavedSearch}
        onDeleteSavedSearch={deleteSavedSearch}
        activeChips={activeChips}
        onOpenFiltersSheet={() => setFilterSheetOpen(true)}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] pb-16 sm:pb-24 flex-grow"
      >
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={<LuSearch className="h-8 w-8" />}
            title="No matching finds."
            description={`Nothing matches your current filters${filters.search.trim() ? ` for "${filters.search.trim()}"` : ""}. Try widening your price range or clearing filters.`}
            actions={
              <>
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
              </>
            }
          />
        ) : (
          <ProductGrid
            products={paginatedProducts}
            favoriteSet={favoriteSet}
            onToggleFavorite={toggleFavorite}
            onSelect={handleSelectProduct}
            layout={viewMode}
          />
        )}

        {filteredProducts.length > 0 && (
          <CatalogPagination
            safePage={safePage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            totalFiltered={filteredProducts.length}
            pageNumbers={pageNumbers}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(size) => {
              setItemsPerPage(size);
              setCurrentPage(1);
            }}
          />
        )}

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
            <ProductGrid
              products={recentProducts.slice(0, 4)}
              favoriteSet={favoriteSet}
              onToggleFavorite={toggleFavorite}
              onSelect={handleSelectProduct}
              keyPrefix="recent"
            />
          </section>
        )}
      </main>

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
