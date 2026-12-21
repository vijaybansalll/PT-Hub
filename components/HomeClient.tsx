"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { LuArrowRight, LuShoppingBag, LuSparkles } from "react-icons/lu";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import FloatingContact from "@/components/FloatingContact";
import { Product } from "@/app/data";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";
import { cn } from "@/app/utils/cn";
import { useFavorites } from "@/app/hooks/useFavorites";
import { handleBuyNow } from "@/app/utils/checkout";

const ProductModal = dynamic(() => import("@/components/ProductModal"), {
  ssr: false,
});

interface HomeClientProps {
  initialProducts: Product[];
  children?: React.ReactNode;
  heroSlot?: React.ReactNode;
  promisesSlot?: React.ReactNode;
}

export default function HomeClient({
  initialProducts,
  heroSlot,
  promisesSlot,
  children,
}: HomeClientProps) {
  const [activeTab, setActiveTab] = useState<string>("All");
  const { favorites, favoriteSet, toggleFavorite } =
    useFavorites(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const featuredProducts = useMemo(() => {
    const newFirst: Product[] = [];
    const regular: Product[] = [];

    for (let i = 0; i < initialProducts.length; i++) {
      const product = initialProducts[i];
      if (activeTab !== "All" && product.category !== activeTab) continue;
      if (product.isNew) {
        newFirst.push(product);
      } else {
        regular.push(product);
      }
    }

    return [...newFirst, ...regular].slice(0, 6);
  }, [initialProducts, activeTab]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: initialProducts.length };
    for (let i = 0; i < initialProducts.length; i++) {
      const cat = initialProducts[i].category;
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [initialProducts]);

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
    <div className="animate-fade-in">
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 font-sans">
        <Navbar favoritesCount={favorites.length} />

        {heroSlot}

        <main
          id="storefront-main"
          className="relative z-0 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 md:py-14 scroll-mt-16"
        >
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3.5 sm:gap-6 mb-5 sm:mb-8 md:mb-10">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-blue-700 border border-blue-200/80 mb-2 sm:mb-3">
                <LuSparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600" />
                <span>Curated Highlights</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Latest{" "}
                <span className="italic font-semibold text-blue-600">
                  Arrivals
                </span>
              </h2>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm md:text-base text-slate-600 max-w-2xl">
                Fresh arrivals across women&apos;s dresses, artificial jewellery,
                and clever Chinese products ready to style and enjoy.
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
              {CATEGORY_LIST.map((category) => {
                const meta = getCategoryMeta(category);
                const isActive = activeTab === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveTab(category)}
                    className={cn(
                      "shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-sm font-semibold transition-all cursor-pointer border",
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-md shadow-blue-600/20"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-blue-50 hover:text-slate-900",
                    )}
                  >
                    <span>{meta.shortLabel}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold leading-none",
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500",
                      )}
                    >
                      {categoryCounts[category] || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="rounded-2xl sm:rounded-3xl border border-dashed border-blue-200 bg-white/80 p-7 sm:p-10 text-center">
              <p className="font-display text-lg sm:text-xl font-bold text-slate-900">
                No items in this collection yet
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                Switch collections or explore the full boutique catalog.
              </p>
              <button
                onClick={() => setActiveTab("All")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Show All Drops
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={favoriteSet.has(product.id)}
                  onToggleFavorite={toggleFavorite}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          )}

          <div className="mt-6 sm:mt-10 md:mt-14 text-center flex flex-wrap items-center justify-center gap-3">
            <Link
              href={
                activeTab === "All"
                  ? "/products"
                  : `/products?category=${encodeURIComponent(activeTab)}`
              }
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 sm:px-8 sm:py-3.5 text-xs sm:text-base font-bold text-white transition-all cursor-pointer hover:scale-[1.02] active:scale-95 shadow-lg shadow-blue-600/25"
            >
              <LuShoppingBag className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
              <span>View Full Catalog ({initialProducts.length} items)</span>
              <LuArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </div>

          {promisesSlot}
        </main>

        <ProductModal
          product={selectedProduct}
          onClose={handleCloseModal}
          isFavorite={
            selectedProduct ? favoriteSet.has(selectedProduct.id) : false
          }
          onToggleFavorite={handleToggleSelectedFavorite}
          onBuyNow={handleBuySelected}
        />

        {children}

        <FloatingContact />
      </div>
    </div>
  );
}
