"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuSearch, LuArrowRight, LuSparkles } from "react-icons/lu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CATEGORY_LIST, getCategoryMeta } from "@/app/utils/categories";

interface ProductSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const POPULAR_TERMS = [
  "Dress",
  "Kundan",
  "Pearl",
  "Organizer",
  "Combo",
  "Under ₹499",
];

export default function ProductSearchModal({
  open,
  onOpenChange,
}: ProductSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const navigateWithQuery = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigateWithQuery("/products");
      return;
    }
    navigateWithQuery(`/products?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-slate-200 p-5 sm:max-w-lg shadow-2xl text-slate-900">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <LuSearch className="h-4.5 w-4.5 text-blue-600" />
            Search Catalog
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          <div className="relative">
            <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-600" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dresses, artificial jewellery, Chinese finds..."
              className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-24 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer"
            >
              <span>Search</span>
              <LuArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <LuSparkles className="h-3 w-3 text-blue-500" />
              Popular Searches
            </p>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() =>
                    term === "Under ₹499"
                      ? navigateWithQuery("/products?maxPrice=499")
                      : navigateWithQuery(
                          `/products?q=${encodeURIComponent(term)}`,
                        )
                  }
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Jump to Category
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORY_LIST.map((cat) => {
                const meta = getCategoryMeta(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      navigateWithQuery(
                        cat === "All"
                          ? "/products"
                          : `/products?category=${encodeURIComponent(cat)}`,
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50/70 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                    {meta.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
