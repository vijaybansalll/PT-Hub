"use client";

import {
  useState,
  useMemo,
  useDeferredValue,
  useCallback,
  Suspense,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { LuSearch, LuSparkles } from "react-icons/lu";
import Navbar from "@/components/Navbar";
import FilterBar from "@/components/FilterBar";
import ProductCard from "@/components/ProductCard";
import FloatingContact from "@/components/FloatingContact";
import { Toaster } from "@/components/ui/sonner";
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
import { cn } from "@/app/utils/cn";
import { useFavorites } from "@/app/hooks/useFavorites";
import { handleBuyNow } from "@/app/utils/checkout";

const ProductModal = dynamic(() => import("@/components/ProductModal"), {
  ssr: false,
});

const CATEGORY_BACKDROPS: Record<string, string> = {
  All: "/assets/images/bg-hero.jpg",
  Dresses: "/assets/images/bg-dresses.jpg",
  Jewellery: "/assets/images/bg-jewellery.jpg",
  Utilities: "/assets/images/bg-chinese-finds.jpg",
};

const SORT_LABELS: Record<string, string> = {
  default: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Highest Rating",
  reviews: "Most Reviewed",
};

const ITEMS_PER_PAGE = 36;

interface ProductsClientProps {
  initialProducts: Product[];
  footerSlot?: React.ReactNode;
}

function ProductsContent({ initialProducts, footerSlot }: ProductsClientProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [categoryState, setCategoryState] = useState<{
    urlCategory: string;
    selected: string;
  }>({ urlCategory: initialCategory, selected: initialCategory });
  const selectedCategory =
    categoryState.urlCategory === initialCategory
      ? categoryState.selected
      : initialCategory;

  const [sortBy, setSortBy] = useState<string>("default");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const deferredSearch = useDeferredValue(searchQuery);
  const { favorites, favoriteSet, toggleFavorite } =
    useFavorites(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const handleCategoryChange = useCallback(
    (category: string) => {
      setCategoryState({ urlCategory: initialCategory, selected: category });
      setCurrentPage(1);
    },
    [initialCategory],
  );

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  }, []);

  const handleSortChange = useCallback((sort: string) => {
    setSortBy(sort);
    setCurrentPage(1);
  }, []);

  const activeMeta = getCategoryMeta(selectedCategory);
  const backdropSrc =
    CATEGORY_BACKDROPS[selectedCategory] || "/assets/images/bg-hero.jpg";

  const filteredProducts = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    const filtered = initialProducts.filter((product) => {
      if (selectedCategory !== "All" && product.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      );
    });

    if (sortBy === "default") return filtered;

    return filtered.toSorted((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "reviews") return b.reviewsCount - a.reviewsCount;
      return 0;
    });
  }, [selectedCategory, sortBy, deferredSearch, initialProducts]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 4) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    return [1, 2, "...", totalPages - 1, totalPages] as const;
  }, [totalPages]);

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
        selectedCategory={selectedCategory}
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
            sizes="100vw"
            className="object-cover object-center opacity-45"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/85 via-blue-50/80 to-slate-50/95 backdrop-blur-[2px]" />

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
        searchQuery={searchQuery}
        setSearchQuery={handleSearchChange}
        selectedCategory={selectedCategory}
        setSelectedCategory={handleCategoryChange}
        categories={CATEGORY_LIST}
        sortBy={sortBy}
        setSortBy={handleSortChange}
        sortLabels={SORT_LABELS}
        products={initialProducts}
      />

      <main className="relative z-0 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-3 sm:py-5 md:py-8 flex-grow w-full">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-3xl border border-dashed border-blue-200 bg-white/80 px-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-4 border border-blue-200/70">
              <LuSearch className="h-8 w-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              No matching finds
            </h3>
            <p className="mt-1 text-sm text-slate-600 max-w-sm">
              We couldn&apos;t find any products matching &quot;
              {searchQuery.trim()}&quot; in {activeMeta.label}.
            </p>
            <Button
              onClick={() => {
                setSearchQuery("");
                handleCategoryChange("All");
                setSortBy("default");
              }}
              className="mt-5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer h-10 border-0 shadow-md shadow-blue-600/20"
            >
              Reset all filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-y-3 sm:gap-y-8 gap-x-2.5 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
            {paginatedProducts.map((product) => (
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

        {totalPages > 1 && (
          <div className="mt-8 md:mt-12 flex flex-col items-center justify-center gap-4 border-t border-slate-200/80 pt-6 md:pt-8 font-sans">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) {
                        setCurrentPage((prev) => prev - 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className={cn(
                      currentPage === 1 && "pointer-events-none opacity-40",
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
                          isActive={currentPage === page}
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
                      if (currentPage < totalPages) {
                        setCurrentPage((prev) => prev + 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className={cn(
                      currentPage === totalPages &&
                        "pointer-events-none opacity-40",
                    )}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>

            <span className="text-xs text-slate-500 font-medium">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{" "}
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}{" "}
              of {filteredProducts.length} items
            </span>
          </div>
        )}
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

      {footerSlot}
      <FloatingContact />
      <Toaster richColors position="bottom-right" />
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
