"use client";

import { useState } from "react";
import { LuBookmark, LuTrash2 } from "react-icons/lu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
  parts.push(filters.category === "All" ? "All categories" : filters.category);
  if (filters.search.trim()) parts.push(`"${filters.search.trim()}"`);
  if (filters.minPrice > 0 || filters.maxPrice !== null) {
    parts.push(formatPriceRangeLabel(filters.minPrice, filters.maxPrice));
  }
  if (filters.minRating > 0) parts.push(`${filters.minRating}★+`);
  if (filters.newOnly) parts.push("New");
  if (filters.popularOnly) parts.push("Bestsellers");
  if (filters.sortBy !== "default") parts.push(SORT_LABELS[filters.sortBy]);
  return parts.join(" • ");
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
      <DialogContent className="bg-white border border-slate-200 p-5 sm:max-w-md shadow-xl text-slate-900">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <LuBookmark className="h-4.5 w-4.5 text-blue-600" />
            Save Search
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Bookmark this filter view for quick one-tap access later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 mt-1">
          <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-3 py-2 text-[11px] font-medium text-blue-900">
            {summarizeFilters(filters)}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="saved-search-name"
              className="text-xs font-semibold text-slate-700"
            >
              Search Name
            </label>
            <input
              id="saved-search-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Festive Dresses Under ₹999"
              maxLength={60}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <DialogFooter className="bg-transparent border-t-0 p-0 mx-0 mb-0 flex flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-full h-9 px-4 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-full h-9 px-5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer border-0"
            >
              Save View
            </Button>
          </DialogFooter>
        </form>

        {savedSearches.length > 0 && (
          <div className="border-t border-slate-100 pt-3 mt-2 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Your Saved Searches ({savedSearches.length})
            </p>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {savedSearches.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onApply(item);
                      onOpenChange(false);
                    }}
                    className="min-w-0 flex-1 text-left cursor-pointer group"
                  >
                    <p className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 truncate">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {summarizeFilters(item.filters)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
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
