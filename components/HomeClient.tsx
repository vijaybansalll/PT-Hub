"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { LuArrowRight } from "react-icons/lu";
import Navbar from "@/components/Navbar";
import StaggerTitle from "@/components/StaggerTitle";
import FloatingContact from "@/components/FloatingContact";
import ProductGrid from "@/components/shared/ProductGrid";
import EmptyState from "@/components/shared/EmptyState";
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
  heroSlot?: React.ReactNode;
  storySlot?: React.ReactNode;
  promisesSlot?: React.ReactNode;
  children?: React.ReactNode;
}

export default function HomeClient({
  initialProducts,
  heroSlot,
  storySlot,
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
    if (selectedProduct) toggleFavorite(selectedProduct.id);
  }, [selectedProduct, toggleFavorite]);

  const handleBuySelected = useCallback(() => {
    if (selectedProduct) {
      handleBuyNow(selectedProduct, () => setSelectedProduct(null));
    }
  }, [selectedProduct]);

  return (
    <div className="min-h-screen bg-[var(--c-bg)] text-[var(--c-fg)] font-sans">
      <Navbar favoritesCount={favorites.length} />

      <main id="main-content" tabIndex={-1}>
        {heroSlot}

        <section
          id="storefront-main"
          aria-label="Latest arrivals"
          className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] py-16 sm:py-24 lg:py-28 scroll-mt-16"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--c-line)]">
            <div className="max-w-2xl">
              <StaggerTitle
                text="Latest arrivals."
                className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.0] tracking-[-0.03em] text-[#11161e]"
              />
              <p className="mt-3 text-sm sm:text-base text-[var(--c-muted)] leading-relaxed">
                Fresh dresses, artificial jewellery, and smart Chinese home
                finds ready to watch and order.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter arrivals by collection"
              className="flex flex-wrap items-center gap-x-1 gap-y-1 sm:gap-2 pb-1"
            >
              {CATEGORY_LIST.map((category) => {
                const meta = getCategoryMeta(category);
                const isActive = activeTab === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(category)}
                    className={cn(
                      "relative shrink-0 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer",
                      isActive
                        ? "text-[#11161e] font-semibold"
                        : "text-[var(--c-muted)] hover:text-[#11161e]",
                    )}
                  >
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{meta.shortLabel}</span>
                      <span className="text-xs tabular-nums text-[var(--c-muted)]">
                        {categoryCounts[category] || 0}
                      </span>
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="home-arrivals-underline"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 36,
                        }}
                        className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#2563eb]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {featuredProducts.length === 0 ? (
            <EmptyState
              className="mt-10 py-12 sm:py-16"
              title="No items in this collection yet."
              description="Switch collections or explore the full catalog."
              actions={
                <button
                  type="button"
                  onClick={() => setActiveTab("All")}
                  className="btn-flood inline-flex items-center gap-2 rounded-sm bg-[#11161e] text-[#f6f5f1] px-6 py-3 text-sm font-medium cursor-pointer [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
                >
                  Show all arrivals
                </button>
              }
            />
          ) : (
            <ProductGrid
              products={featuredProducts}
              favoriteSet={favoriteSet}
              onToggleFavorite={toggleFavorite}
              onSelect={setSelectedProduct}
              columns={3}
              className="mt-8 sm:mt-10"
            />
          )}

          <div className="mt-10 sm:mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--c-line)] pt-8">
            <p className="text-sm text-[var(--c-muted)] tabular-nums">
              Showing {featuredProducts.length} of {initialProducts.length}{" "}
              items in the showroom.
            </p>
            <Link
              href={
                activeTab === "All"
                  ? "/products"
                  : `/products?category=${encodeURIComponent(activeTab)}`
              }
              className="btn-flood inline-flex items-center gap-2.5 rounded-sm bg-[#11161e] text-[#f6f5f1] px-6 py-3.5 text-sm font-medium [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
            >
              <span>View full catalog ({initialProducts.length})</span>
              <LuArrowRight className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </section>

        {storySlot}
        {promisesSlot}
        {children}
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

      <FloatingContact />
    </div>
  );
}
