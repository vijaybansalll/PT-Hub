"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LuHeart, LuUser, LuSearch } from "react-icons/lu";
import Logo from "./Logo";
import { cn } from "@/app/utils/cn";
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
      // Transition to solid limestone right as scrolling begins so the header
      // never floats transparently over scrolling hero headlines on phones.
      setHasScrolledPastHero(window.scrollY > 40);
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
      if (pathname === "/products" && setSelectedCategory) {
        setSelectedCategory(category);
      } else if (category === "All") {
        router.push("/products");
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
          "z-40 w-full transition-[background-color,border-color,color,box-shadow] duration-300 ease-out",
          isHome ? "fixed top-0 left-0 right-0" : "sticky top-0",
          isTransparent
            ? "bg-transparent border-b border-white/15 text-white"
            : "bg-[#f6f5f1]/94 backdrop-blur-md border-b border-[#11161e]/12 text-[#11161e]",
        )}
      >
        <div className="mx-auto flex h-16 md:h-18 max-w-[1440px] items-center justify-between px-[var(--gutter)]">
          <Logo inverted={isTransparent} />

          {/* Desktop editorial navigation */}
          <nav
            aria-label="Primary collections"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {categories.map((category) => {
              const meta = getCategoryMeta(category);
              const isCurrent =
                pathname === "/products" && selectedCategory === category;

              if (pathname === "/products" && setSelectedCategory) {
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryClick(category)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "nav-draw text-sm font-medium tracking-[-0.01em] cursor-pointer transition-colors duration-200",
                      isCurrent
                        ? "text-[#2563eb] font-semibold"
                        : "text-[#11161e]/78 hover:text-[#11161e]",
                    )}
                  >
                    {meta.shortLabel}
                  </button>
                );
              }

              const href =
                category === "All"
                  ? "/products"
                  : `/products?category=${encodeURIComponent(category)}`;

              return (
                <Link
                  key={category}
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "nav-draw text-sm font-medium tracking-[-0.01em] transition-colors duration-200",
                    isTransparent
                      ? "text-white/90 hover:text-white"
                      : "text-[#11161e]/80 hover:text-[#11161e]",
                  )}
                >
                  {meta.shortLabel}
                </Link>
              );
            })}
          </nav>

          {/* Utility controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              title="Search catalog"
              className={cn(
                "flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-sm border transition-colors duration-200 cursor-pointer",
                isTransparent
                  ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#11161e]/15 bg-white text-[#11161e] hover:border-[#2563eb] hover:text-[#2563eb]",
              )}
            >
              <LuSearch className="h-4 w-4" />
            </button>

            <Link
              href="/favorites"
              aria-label={`Saved wishlist (${favoritesCount} items)`}
              title="Saved wishlist"
              className={cn(
                "relative flex h-9 items-center justify-center gap-1.5 rounded-sm border px-2.5 sm:h-10 sm:px-3.5 text-xs font-medium transition-colors duration-200 cursor-pointer",
                isTransparent
                  ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#11161e]/15 bg-white text-[#11161e] hover:border-[#2563eb] hover:text-[#2563eb]",
              )}
            >
              <LuHeart
                className={cn(
                  "h-4 w-4 transition-colors",
                  favoritesCount > 0
                    ? isTransparent
                      ? "fill-white text-white"
                      : "fill-[#2563eb] text-[#2563eb]"
                    : "",
                )}
              />
              <span className="hidden sm:inline">Saved</span>
              {favoritesCount > 0 && (
                <span className="tabular-nums font-semibold">
                  ({favoritesCount})
                </span>
              )}
            </Link>

            {isLoggedIn && (
              <Link
                href="/dashboard"
                aria-label="Admin dashboard"
                title="Go to Dashboard"
                className={cn(
                  "flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-sm border transition-colors duration-200 cursor-pointer",
                  isTransparent
                    ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                    : "border-[#11161e]/15 bg-white text-[#11161e] hover:border-[#2563eb] hover:text-[#2563eb]",
                )}
              >
                <LuUser className="h-4 w-4" />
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
