"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { LuHeart, LuUser, LuSearch } from "react-icons/lu";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Logo from "./Logo";
import { cn } from "@/app/utils/cn";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";
import { checkClientSession } from "@/app/utils/clientAuth";

const ProductSearchModal = dynamic(
  () => import("@/components/ProductSearchModal"),
  { ssr: false },
);

interface NavbarProps {
  selectedCategory?: string;
  setSelectedCategory?: (category: string) => void;
  categories?: string[];
  favoritesCount: number;
}

export default function Navbar({
  selectedCategory = "All",
  setSelectedCategory,
  categories = CATEGORY_LIST,
  favoritesCount,
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasScrolledPastHero, setHasScrolledPastHero] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    let active = true;
    checkClientSession().then((authed) => {
      if (active) setIsLoggedIn(authed);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const updateNavbarState = () => {
      const heroEl = document.getElementById("hero-section");
      if (!heroEl) {
        setHasScrolledPastHero(window.scrollY > 240);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      // Reveal solid navbar background once the user has scrolled past the hero section
      setHasScrolledPastHero(rect.bottom <= 72);
    };

    updateNavbarState();
    window.addEventListener("scroll", updateNavbarState, { passive: true });
    window.addEventListener("resize", updateNavbarState, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateNavbarState);
      window.removeEventListener("resize", updateNavbarState);
    };
  }, [isHome]);

  const isTransparent = isHome && !hasScrolledPastHero;

  const handleCategoryClick = useCallback(
    (category: string) => {
      if (pathname === "/products") {
        if (setSelectedCategory) {
          setSelectedCategory(category);
        }
      } else {
        router.push(`/products?category=${encodeURIComponent(category)}`);
      }
    },
    [pathname, setSelectedCategory, router],
  );

  return (
    <>
      <header
        className={cn(
          "z-40 w-full transition-all duration-300",
          isHome ? "fixed top-0 left-0 right-0" : "sticky top-0",
          isTransparent
            ? "bg-transparent border-b border-transparent"
            : "bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-xs",
        )}
      >
        <div className="mx-auto flex h-14 sm:h-16 md:h-18 max-w-7xl items-center justify-between px-3.5 sm:px-6 lg:px-8">
          <Logo inverted={isTransparent} />

          {/* Category Navigation (Desktop) */}
          <Tabs
            value={selectedCategory}
            onValueChange={handleCategoryClick}
            className="hidden md:flex"
          >
            <TabsList
              className={cn(
                "p-1 rounded-full border flex gap-1 transition-all duration-300",
                isTransparent
                  ? "bg-white/15 backdrop-blur-md border-white/25"
                  : "bg-slate-100/90 border-slate-200/80 shadow-2xs",
              )}
            >
              {categories.map((category) => {
                const meta = getCategoryMeta(category);
                const isActive = selectedCategory === category;
                return (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className={cn(
                      "px-4 py-1.5 text-sm font-medium rounded-full cursor-pointer transition-all",
                      "data-active:bg-gradient-to-r data-active:from-blue-600 data-active:to-indigo-600 data-active:text-white data-active:font-semibold data-active:shadow-sm data-active:shadow-blue-600/25",
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-sm shadow-blue-600/25"
                        : isTransparent
                          ? "text-white/90 hover:text-white hover:bg-white/15"
                          : "text-slate-600 hover:text-slate-900 hover:bg-blue-50/70",
                    )}
                  >
                    {meta.shortLabel}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

          {/* Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              href="/products"
              className={cn(
                "hidden sm:inline-flex items-center rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300",
                isTransparent
                  ? "bg-white/15 hover:bg-white/25 text-white border-white/25 backdrop-blur-md"
                  : "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200/80",
              )}
            >
              Shop Catalog
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              title="Search catalog"
              className={cn(
                "flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer",
                isTransparent
                  ? "border-white/25 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white"
                  : "border-slate-200 bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-600 shadow-2xs",
              )}
            >
              <LuSearch className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </button>

            <Link
              href="/favorites"
              className={cn(
                "relative flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer",
                isTransparent
                  ? "border-white/25 bg-white/15 hover:bg-white/25 backdrop-blur-md"
                  : "border-slate-200 bg-white hover:bg-blue-50 shadow-2xs",
              )}
              title="View Favorites"
            >
              <LuHeart
                className={cn(
                  "h-4 w-4 sm:h-5 sm:w-5 transition-colors",
                  favoritesCount > 0
                    ? isTransparent
                      ? "fill-white text-white"
                      : "fill-blue-600 text-blue-600"
                    : isTransparent
                      ? "text-white"
                      : "text-slate-600",
                )}
              />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-blue-600 text-[9px] sm:text-[10px] font-bold text-white shadow-sm shadow-blue-600/30">
                  {favoritesCount}
                </span>
              )}
            </Link>

            {isLoggedIn && (
              <Link
                href="/dashboard"
                className={cn(
                  "relative flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer",
                  isTransparent
                    ? "border-white/25 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white"
                    : "border-slate-200 bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-600 shadow-2xs",
                )}
                title="Go to Dashboard"
              >
                <LuUser className="h-4 w-4 sm:h-5 sm:w-5 transition-colors" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {searchOpen && (
        <ProductSearchModal open={searchOpen} onOpenChange={setSearchOpen} />
      )}
    </>
  );
}
