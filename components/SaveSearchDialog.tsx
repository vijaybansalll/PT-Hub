"use client";

import { useState } from "react";
import { LuTrash2 } from "react-icons/lu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ProductFilterState,
  formatPriceRangeLabel,
  SORT_LABELS,
} from "@/app/utils/productFilters";
import { SavedSearchItem } from "@/app/hooks/useSavedSearches";

interface SaveSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ProductFilterState;
  savedSearches: SavedSearchItem[];
  onSave: (name: string) => void;
  onApply: (item: SavedSearchItem) => void;
  onDelete: (id: string) => void;
}

function summarizeFilters(filters: ProductFilterState): string {
  const parts: string[] = [];
  parts.push(filters.category === "All" ? "All collections" : filters.category);
  if (filters.search.trim()) parts.push(`"${filters.search.trim()}"`);
  if (filters.minPrice > 0 || filters.maxPrice !== null) {
    parts.push(formatPriceRangeLabel(filters.minPrice, filters.maxPrice));
  }
  if (filters.minRating > 0) parts.push(`${filters.minRating}★+`);
  if (filters.newOnly) parts.push("New");
  if (filters.popularOnly) parts.push("Bestsellers");
  if (filters.sortBy !== "default") parts.push(SORT_LABELS[filters.sortBy]);
  return parts.join(", ");
}

export default function SaveSearchDialog({
  open,
  onOpenChange,
  filters,
  savedSearches,
  onSave,
  onApply,
  onDelete,
}: SaveSearchDialogProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const finalName =
      trimmed ||
      `${filters.category === "All" ? "Catalog" : filters.category} Edit`;
    onSave(finalName);
    setName("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#f6f5f1] border border-[var(--c-line-strong)] p-6 sm:max-w-md shadow-2xl text-[#11161e] rounded-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal text-[#11161e]">
            Save this search
          </DialogTitle>
          <DialogDescription className="text-xs text-[var(--c-muted)]">
            Bookmark these filters for one-tap access later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          <div className="rounded-sm bg-[#eff6ff] border border-[#bfdbfe] px-3.5 py-2.5 text-xs font-medium text-[#1d4ed8]">
            {summarizeFilters(filters)}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="saved-search-name"
              className="text-xs font-semibold text-[#11161e]"
            >
              Name
            </label>
            <input
              id="saved-search-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Festive Dresses Under ₹999"
              maxLength={60}
              className="h-10 w-full rounded-sm border border-[var(--c-line-strong)] bg-white px-3 text-sm text-[#11161e] placeholder:text-[var(--c-muted)] focus:border-[#2563eb] focus:outline-none"
            />
          </div>

          <DialogFooter className="bg-transparent border-t-0 p-0 mx-0 mb-0 flex flex-row justify-end gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-sm border border-[var(--c-line-strong)] bg-white h-10 px-4 text-xs font-medium text-[#11161e] hover:bg-[#efede6] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-sm h-10 px-5 text-xs font-semibold bg-[#11161e] hover:bg-[#2563eb] text-[#f6f5f1] transition-colors cursor-pointer"
            >
              Save view
            </button>
          </DialogFooter>
        </form>

        {savedSearches.length > 0 && (
          <div className="border-t border-[var(--c-line)] pt-4 mt-2 space-y-2">
            <p className="text-xs font-medium text-[var(--c-muted)]">
              Saved views ({savedSearches.length})
            </p>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {savedSearches.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-sm border border-[var(--c-line)] bg-white px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onApply(item);
                      onOpenChange(false);
                    }}
                    className="min-w-0 flex-1 text-left cursor-pointer group"
                  >
                    <p className="text-xs font-semibold text-[#11161e] group-hover:text-[#2563eb] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[var(--c-muted)] truncate">
                      {summarizeFilters(item.filters)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-[var(--c-muted)] hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    <LuTrash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
