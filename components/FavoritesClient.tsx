"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  LuArrowLeft,
  LuHeart,
  LuShoppingBag,
  LuSparkles,
  LuSearch,
  LuX,
  LuTrash2,
} from "react-icons/lu";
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
import ProductCard from "@/components/ProductCard";
import FloatingContact from "@/components/FloatingContact";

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
  const { favoriteSet, toggleFavorite, clearFavorites } =
    useFavorites(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<ProductSortKey>("default");

  const favoriteProducts = useMemo(() => {
    return initialProducts.filter((product) => favoriteSet.has(product.id));
  }, [favoriteSet, initialProducts]);

  const filteredFavorites = useMemo(() => {
    return applyProductFilters(favoriteProducts, {
      ...DEFAULT_PRODUCT_FILTERS,
      search: searchQuery,
      category: selectedCategory,
      sortBy,
    });
  }, [favoriteProducts, searchQuery, selectedCategory, sortBy]);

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
    if (activeModalProduct) {
      toggleFavorite(activeModalProduct.id);
    }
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
    toast.success("Wishlist cleared", { id: "wishlist-cleared" });
  }, [clearFavorites]);

  return (
    <div className="animate-fade-in">
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 font-sans flex flex-col">
        <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-xl transition-colors duration-300">
          <div className="mx-auto flex h-13 sm:h-16 max-w-7xl items-center justify-between px-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link
                href="/"
                className="flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-blue-50 transition-colors cursor-pointer"
                title="Back to Shop"
              >
                <LuArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
              </Link>
              <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Saved{" "}
                <span className="italic font-semibold text-blue-600">
                  Wishlist
                </span>
              </span>
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200/80 px-3 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
            >
              Browse Catalog
            </Link>
          </div>
        </header>

        <section className="relative overflow-hidden pt-5 pb-4 sm:pt-14 sm:pb-10 border-b border-blue-100/80">
          <div className="pointer-events-none absolute inset-0 -z-20">
            <Image
              src="/assets/images/bg-jewellery.jpg"
              alt="Curated wishlist jewellery backdrop"
              fill
              priority
              quality={70}
              sizes="100vw"
              className="object-cover object-center opacity-40"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/88 via-blue-50/82 to-slate-50/95" />

          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 text-center sm:text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-blue-700 border border-blue-200/80 shadow-2xs mb-2 sm:mb-3">
                <LuSparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600" />
                <span>Your Personal Edit</span>
              </div>
              <h1 className="font-display text-2xl sm:text-5xl font-bold tracking-tight text-slate-900">
                Your Loved{" "}
                <span className="italic font-semibold text-blue-600">Items</span>
              </h1>
              <p className="mt-1.5 sm:mt-2 max-w-xl text-xs sm:text-sm md:text-base text-slate-600">
                Keep track of your favorite dresses, artificial jewellery, and
                smart Chinese products—ready to order whenever you are.
              </p>
            </div>

            {favoriteProducts.length > 0 && (
              <div className="inline-flex self-center sm:self-auto items-center gap-4 rounded-2xl border border-blue-100 bg-white/90 px-4 py-2.5 shadow-2xs">
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    Saved Items
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900">
                    {favoriteProducts.length}
                  </p>
                </div>
                <div className="h-7 w-px bg-slate-200" />
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    Total Value
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-blue-600">
                    ₹{totalWishlistValue.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <main className="relative z-0 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8 flex-grow w-full">
          {favoriteProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 md:py-24 text-center border-2 border-dashed border-blue-200 rounded-2xl sm:rounded-3xl p-5 md:p-12 bg-white/80 backdrop-blur-sm">
              <div className="flex size-12 md:size-16 items-center justify-center rounded-full bg-blue-100/80 text-blue-600 mb-4 sm:mb-6 relative">
                <LuHeart className="size-6 md:size-8 fill-blue-500/20" />
              </div>
              <h3 className="font-display text-lg md:text-2xl font-bold text-slate-900">
                Your wishlist is waiting
              </h3>
              <p className="mt-1.5 text-xs md:text-sm text-slate-600 max-w-sm">
                Tap the heart icon on any dress, jewellery piece, or Chinese find
                to save it here for quick WhatsApp ordering.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold text-white hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/25 cursor-pointer"
              >
                <LuShoppingBag className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                Explore Collections
              </Link>
            </div>
          ) : (
            <>
              {/* Wishlist Search & Filter Controls */}
              <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl border border-slate-200/85 bg-white p-3 sm:p-4 shadow-2xs">
                <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                  <div className="relative flex-1 sm:max-w-xs">
                    <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-600" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search saved items..."
                      aria-label="Search wishlist"
                      className="h-9 w-full rounded-full border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <LuX className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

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
                            "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all cursor-pointer",
                            active
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-blue-50",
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
                    className="h-9 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none cursor-pointer"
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
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-200 bg-red-50/60 px-3 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer shrink-0"
                  >
                    <LuTrash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                </div>
              </div>

              {filteredFavorites.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 py-14 px-6 text-center">
                  <p className="text-sm font-semibold text-slate-800">
                    No saved items match your current filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                      setSortBy("default");
                    }}
                    className="mt-3 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-500 cursor-pointer"
                  >
                    Reset wishlist filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 xl:gap-8">
                  {filteredFavorites.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isFavorite={true}
                      onToggleFavorite={toggleFavorite}
                      onSelect={setSelectedProduct}
                    />
                  ))}
                </div>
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
    </div>
  );
}
