"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { LuArrowRight, LuShoppingBag, LuSparkles } from "react-icons/lu";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import FloatingContact from "@/components/FloatingContact";
import { Toaster } from "@/components/ui/sonner";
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

        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8 md:mb-10">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/80 mb-3">
                <LuSparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>Curated Highlights</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Latest{" "}
                <span className="italic font-semibold text-blue-600">
                  Arrivals
                </span>
              </h2>
              <p className="mt-2 text-sm md:text-base text-slate-600 max-w-2xl">
                Fresh arrivals across women&apos;s dresses, artificial jewellery,
                and clever Chinese products ready to style and enjoy.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_LIST.map((category) => {
                const meta = getCategoryMeta(category);
                const isActive = activeTab === category;
                return (
                  <button
                    key={category}
                    onClick={() => setActiveTab(category)}
                    className={cn(
                      "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer border",
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-md shadow-blue-600/20"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-blue-50 hover:text-slate-900",
                    )}
                  >
                    {meta.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-blue-200 bg-white/80 p-10 text-center">
              <p className="font-display text-xl font-bold text-slate-900">
                No items in this collection yet
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Switch collections or explore the full boutique catalog.
              </p>
              <button
                onClick={() => setActiveTab("All")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Show All Drops
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-y-4 sm:gap-y-8 gap-x-3.5 sm:gap-x-6 lg:grid-cols-3 xl:gap-x-8">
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

          <div className="mt-10 md:mt-14 text-center flex flex-wrap items-center justify-center gap-3">
            <Link
              href={
                activeTab === "All"
                  ? "/products"
                  : `/products?category=${encodeURIComponent(activeTab)}`
              }
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-sm sm:text-base font-bold text-white transition-all cursor-pointer hover:scale-[1.02] active:scale-95 shadow-lg shadow-blue-600/25"
            >
              <LuShoppingBag className="h-4.5 w-4.5" />
              <span>View Full Catalog ({initialProducts.length} items)</span>
              <LuArrowRight className="h-4 w-4" />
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
        <Toaster richColors position="bottom-right" />
      </div>
    </div>
  );
}
