"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { LuHeart, LuArrowRight, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import { Product } from "@/app/data";
import { useFavorites } from "@/app/hooks/useFavorites";
import { handleBuyNow } from "@/app/utils/checkout";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";
import {
  SORT_LABELS,
  ProductSortKey,
  applyProductFilters,
  DEFAULT_PRODUCT_FILTERS,
} from "@/app/utils/productFilters";
import { cn } from "@/app/utils/cn";
import Navbar from "@/components/Navbar";
import StaggerTitle from "@/components/StaggerTitle";
import FloatingContact from "@/components/FloatingContact";
import ProductGrid from "@/components/shared/ProductGrid";
import EmptyState from "@/components/shared/EmptyState";
import SearchInput from "@/components/shared/SearchInput";

const ProductModal = dynamic(() => import("@/components/ProductModal"), {
  ssr: false,
});

interface FavoritesClientProps {
  initialProducts: Product[];
  footerSlot?: React.ReactNode;
}

export default function FavoritesClient({
  initialProducts,
  footerSlot,
}: FavoritesClientProps) {
  const { favorites, favoriteSet, toggleFavorite, clearFavorites } =
    useFavorites(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<ProductSortKey>("default");

  const favoriteProducts = useMemo(
    () => initialProducts.filter((product) => favoriteSet.has(product.id)),
    [favoriteSet, initialProducts],
  );

  const filteredFavorites = useMemo(
    () =>
      applyProductFilters(favoriteProducts, {
        ...DEFAULT_PRODUCT_FILTERS,
        search: searchQuery,
        category: selectedCategory,
        sortBy,
      }),
    [favoriteProducts, searchQuery, selectedCategory, sortBy],
  );

  const totalWishlistValue = useMemo(
    () => favoriteProducts.reduce((sum, p) => sum + p.price, 0),
    [favoriteProducts],
  );

  const activeModalProduct =
    selectedProduct && favoriteSet.has(selectedProduct.id)
      ? selectedProduct
      : null;

  const handleCloseModal = useCallback(() => setSelectedProduct(null), []);

  const handleToggleSelectedFavorite = useCallback(() => {
    if (activeModalProduct) toggleFavorite(activeModalProduct.id);
  }, [activeModalProduct, toggleFavorite]);

  const handleBuySelected = useCallback(() => {
    if (activeModalProduct) {
      handleBuyNow(activeModalProduct, () => setSelectedProduct(null));
    }
  }, [activeModalProduct]);

  const handleClearWishlist = useCallback(() => {
    clearFavorites();
    setSearchQuery("");
    setSelectedCategory("All");
    setSortBy("default");
    toast.success("Wishlist cleared.", { id: "wishlist-cleared" });
  }, [clearFavorites]);

  return (
    <div className="min-h-screen bg-[var(--c-bg)] text-[var(--c-fg)] font-sans flex flex-col">
      <Navbar favoritesCount={favorites.length} />

      <section className="border-b border-[var(--c-line)] bg-[#efede6]">
        <div className="mx-auto max-w-[1440px] px-[var(--gutter)] py-10 sm:py-14 lg:py-16 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <StaggerTitle
              as="h1"
              immediate
              text="Saved wishlist"
              className="font-display text-[clamp(2.4rem,5vw,4.2rem)] font-normal leading-[0.96] tracking-[-0.03em] text-[#11161e]"
            />
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[var(--c-muted)] leading-relaxed">
              Dresses, artificial jewellery, and Chinese finds kept aside for
              your next WhatsApp order.
            </p>
          </div>

          {favoriteProducts.length > 0 && (
            <div className="flex items-center gap-8 border-t sm:border-t-0 sm:border-l border-[var(--c-line)] pt-4 sm:pt-0 sm:pl-8">
              <div>
                <p className="text-xs text-[var(--c-muted)]">Saved items</p>
                <p className="font-display text-3xl leading-none text-[#11161e] mt-1 tabular-nums">
                  {favoriteProducts.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--c-muted)]">Total estimate</p>
                <p className="font-display text-3xl leading-none text-[#2563eb] mt-1 tabular-nums">
                  ₹{totalWishlistValue.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] py-10 sm:py-14 flex-grow"
      >
        {favoriteProducts.length === 0 ? (
          <EmptyState
            icon={<LuHeart className="h-8 w-8" />}
            title="Nothing saved yet."
            description="Tap the heart on any dress, jewellery piece, or smart home item to collect it here."
            actions={
              <Link
                href="/products"
                className="btn-flood inline-flex items-center gap-2.5 rounded-sm bg-[#11161e] text-[#f6f5f1] px-6 py-3.5 text-sm font-medium [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
              >
                <span>Browse catalog</span>
                <LuArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            }
          />
        ) : (
          <>
            <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-[var(--c-line)] pb-5">
              <div className="flex flex-col sm:flex-row gap-3 flex-1">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Filter saved items..."
                  ariaLabel="Search wishlist"
                  className="flex-1 sm:max-w-xs"
                />

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                  {CATEGORY_LIST.map((cat) => {
                    const meta = getCategoryMeta(cat);
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={cn(
                          "shrink-0 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "border-[#11161e] bg-[#11161e] text-[#f6f5f1]"
                            : "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#2563eb]",
                        )}
                      >
                        {meta.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ProductSortKey)}
                  aria-label="Sort saved items"
                  className="h-10 rounded-sm border border-[var(--c-line-strong)] bg-white px-3 text-xs font-semibold text-[#11161e] focus:border-[#2563eb] focus:outline-none cursor-pointer"
                >
                  {(
                    Object.entries(SORT_LABELS) as [ProductSortKey, string][]
                  ).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleClearWishlist}
                  className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-red-200 bg-red-50/70 px-3.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors cursor-pointer shrink-0"
                >
                  <LuTrash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </div>
            </div>

            {filteredFavorites.length === 0 ? (
              <EmptyState
                className="py-14"
                title="No matching saved items."
                description="No saved items match your current filter."
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                      setSortBy("default");
                    }}
                    className="rounded-sm bg-[#11161e] px-5 py-2.5 text-xs font-semibold text-[#f6f5f1] hover:bg-[#2563eb] transition-colors cursor-pointer"
                  >
                    Reset filters
                  </button>
                }
              />
            ) : (
              <ProductGrid
                products={filteredFavorites}
                favoriteSet={favoriteSet}
                onToggleFavorite={toggleFavorite}
                onSelect={setSelectedProduct}
              />
            )}
          </>
        )}
      </main>

      <ProductModal
        product={activeModalProduct}
        onClose={handleCloseModal}
        isFavorite={Boolean(activeModalProduct)}
        onToggleFavorite={handleToggleSelectedFavorite}
        onBuyNow={handleBuySelected}
      />

      {footerSlot}
      <FloatingContact />
    </div>
  );
}
