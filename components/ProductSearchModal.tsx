"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuSearch, LuArrowRight } from "react-icons/lu";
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
      <DialogContent className="bg-[#f6f5f1] border border-[var(--c-line-strong)] p-6 sm:max-w-lg shadow-2xl text-[#11161e] rounded-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal text-[#11161e]">
            Search catalog
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-1">
          <div className="relative">
            <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--c-muted)]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dresses, artificial jewellery, Chinese finds..."
              className="h-11 w-full rounded-sm border border-[var(--c-line-strong)] bg-white pl-10 pr-24 text-sm text-[#11161e] placeholder:text-[var(--c-muted)] focus:border-[#2563eb] focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-sm bg-[#11161e] px-3.5 h-8 text-xs font-semibold text-[#f6f5f1] hover:bg-[#2563eb] transition-colors cursor-pointer"
            >
              <span>Go</span>
              <LuArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--c-muted)]">
              Popular terms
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
                  className="rounded-sm border border-[var(--c-line-strong)] bg-white px-3 py-1.5 text-xs font-medium text-[#11161e] hover:border-[#2563eb] hover:text-[#2563eb] transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--c-line)] pt-4">
            <p className="text-xs font-medium text-[var(--c-muted)]">
              Jump to collection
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
                    className="rounded-sm border border-[var(--c-line-strong)] bg-white px-3 py-2 text-xs font-medium text-[#11161e] hover:bg-[#11161e] hover:text-[#f6f5f1] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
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
