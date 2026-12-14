"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuSearch, LuSlidersHorizontal, LuChevronDown, LuCheck } from "react-icons/lu";
import { cn } from "@/app/utils/cn";
import { getCategoryMeta } from "@/app/utils/categories";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Product } from "@/app/data";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";

interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  categories: string[];
  sortBy: string;
  setSortBy: (sort: string) => void;
  sortLabels: Record<string, string>;
  products?: Product[];
}

export default function FilterBar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  sortBy,
  setSortBy,
  sortLabels,
  products = [],
}: FilterBarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingSuggestions = useMemo(() => {
    if (products.length === 0) return [];
    const results: Product[] = [];
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      if (
        normalizedQuery === "" ||
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.description.toLowerCase().includes(normalizedQuery)
      ) {
        results.push(p);
        if (results.length === 5) break;
      }
    }
    return results;
  }, [products, normalizedQuery]);

  return (
    <section className="relative z-30 mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 py-3 sm:py-6">
      <div className="flex flex-col gap-2.5 sm:gap-4 md:flex-row md:items-center md:justify-between rounded-xl sm:rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur-md p-2.5 sm:p-4 shadow-sm">
        {/* Category selection pills (Mobile) */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none w-full">
          <Tabs
            value={selectedCategory}
            onValueChange={setSelectedCategory}
            className="w-full"
          >
            <TabsList className="bg-slate-100 p-0.5 rounded-full border border-slate-200/70 flex gap-0.5 w-fit">
              {categories.map((category) => {
                const meta = getCategoryMeta(category);
                const isActive = selectedCategory === category;
                return (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className={cn(
                      "px-3 py-1 text-[11px] font-semibold rounded-full transition-all cursor-pointer",
                      "data-active:bg-gradient-to-r data-active:from-blue-600 data-active:to-indigo-600 data-active:text-white data-active:shadow-sm",
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900",
                    )}
                  >
                    {meta.shortLabel}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>

        {/* Search Input field (Combobox Autocomplete) */}
        <Combobox
          value={normalizedQuery === "" ? "" : searchQuery}
          onValueChange={(val) => setSearchQuery(val || " ")}
        >
          <div className="relative flex-1 max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 z-10">
              <LuSearch className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600" />
            </div>
            <ComboboxInput
              placeholder="Search dresses, jewellery, Chinese finds..."
              value={normalizedQuery === "" ? "" : searchQuery}
              onChange={(e) => setSearchQuery(e.target.value || " ")}
              className="pl-9 pr-9 py-2 rounded-full h-9 sm:h-10 text-xs sm:text-sm bg-slate-50 border-slate-200 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-full"
              showTrigger={false}
              showClear={normalizedQuery !== ""}
            />
            {products.length > 0 && (
              <ComboboxContent className="bg-white border border-slate-200 shadow-xl rounded-2xl mt-1.5 w-full max-h-60 overflow-y-auto">
                <ComboboxList>
                  {matchingSuggestions.map((product) => (
                    <ComboboxItem
                      key={product.id}
                      value={product.name}
                      className="cursor-pointer text-slate-800 hover:bg-blue-50 rounded-lg mx-1 text-xs sm:text-sm"
                    >
                      {product.name}
                    </ComboboxItem>
                  ))}
                  {matchingSuggestions.length === 0 && (
                    <ComboboxEmpty className="py-3 text-center text-slate-400 text-xs">
                      No matching products
                    </ComboboxEmpty>
                  )}
                </ComboboxList>
              </ComboboxContent>
            )}
          </div>
        </Combobox>

        {/* Sorting Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-600 shadow-2xs hover:bg-blue-50/70 transition-all w-full md:w-auto justify-between cursor-pointer h-9 sm:h-10"
          >
            <span className="flex items-center gap-1.5 sm:gap-2">
              <LuSlidersHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600" />
              Sort:{" "}
              <span className="text-slate-900 font-bold">
                {sortLabels[sortBy] || "Featured"}
              </span>
            </span>
            <LuChevronDown
              className={cn(
                "h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-500 transition-transform duration-200",
                isDropdownOpen && "rotate-180",
              )}
            />
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsDropdownOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 z-50 focus:outline-none"
                >
                  {Object.entries(sortLabels).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => {
                        setSortBy(key);
                        setIsDropdownOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                        sortBy === key
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                          : "text-slate-700 hover:bg-blue-50",
                      )}
                    >
                      {label}
                      {sortBy === key && <LuCheck className="h-4 w-4" />}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
