"use client";

import { useState, useEffect, useCallback } from "react";
import { LuHeart, LuUser, LuSparkles } from "react-icons/lu";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Logo from "./Logo";
import { cn } from "@/app/utils/cn";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";
import { checkClientSession } from "@/app/utils/clientAuth";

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
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    let active = true;
    checkClientSession().then((authed) => {
      if (active) setIsLoggedIn(authed);
    });
    return () => {
      active = false;
    };
  }, []);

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
    <header className="sticky top-0 z-40 w-full">
      {/* Subtle pastel-blue announcement ribbon */}
      <div className="bg-gradient-to-r from-blue-50 via-sky-50 to-indigo-50 border-b border-blue-200/60 py-1 px-3 text-center">
        <p className="text-[10px] sm:text-xs font-medium text-slate-700 flex items-center justify-center gap-1.5 tracking-wide leading-tight truncate">
          <LuSparkles className="h-3 w-3 text-blue-600 shrink-0" />
          <span className="truncate">
            New Drops: Dresses, Artificial Jewellery &amp; Chinese Finds
          </span>
        </p>
      </div>

      <div className="w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-xl transition-colors duration-300">
        <div className="mx-auto flex h-13 sm:h-16 md:h-18 max-w-7xl items-center justify-between px-3.5 sm:px-6 lg:px-8">
          <Logo />

          {/* Category Navigation (Desktop) */}
          <Tabs
            value={selectedCategory}
            onValueChange={handleCategoryClick}
            className="hidden md:flex"
          >
            <TabsList className="bg-slate-100/90 p-1 rounded-full border border-slate-200/80 shadow-2xs flex gap-1">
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
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/products"
              className="hidden sm:inline-flex items-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 px-4 py-2 text-xs font-semibold transition-colors"
            >
              Shop Catalog
            </Link>

            <Link
              href="/favorites"
              className="relative flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-blue-50 transition-colors cursor-pointer shadow-2xs"
              title="View Favorites"
            >
              <LuHeart
                className={cn(
                  "h-4 w-4 sm:h-5 sm:w-5 transition-colors",
                  favoritesCount > 0
                    ? "fill-blue-600 text-blue-600"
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
                className="relative flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-blue-50 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-2xs"
                title="Go to Dashboard"
              >
                <LuUser className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600 hover:text-blue-600 transition-colors" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
