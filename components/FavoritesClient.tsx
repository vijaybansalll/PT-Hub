"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { LuArrowLeft, LuHeart, LuShoppingBag, LuSparkles } from "react-icons/lu";
import { Toaster } from "@/components/ui/sonner";
import { Product } from "@/app/data";
import { useFavorites } from "@/app/hooks/useFavorites";
import { handleBuyNow } from "@/app/utils/checkout";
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
  const { favoriteSet, toggleFavorite } = useFavorites(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const favoriteProducts = useMemo(() => {
    return initialProducts.filter((product) => favoriteSet.has(product.id));
  }, [favoriteSet, initialProducts]);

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
              sizes="100vw"
              className="object-cover object-center opacity-40"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/88 via-blue-50/82 to-slate-50/95 backdrop-blur-[2px]" />

          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 text-center sm:text-left">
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
            <div className="grid grid-cols-2 gap-y-3 sm:gap-y-8 gap-x-2.5 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
              {favoriteProducts.map((product) => (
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
        <Toaster richColors position="bottom-right" />
      </div>
    </div>
  );
}
