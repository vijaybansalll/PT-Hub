"use client";

import { LuBookmark, LuSlidersHorizontal, LuX } from "react-icons/lu";
import { QUICK_SEARCH_PRESETS } from "@/app/utils/productFilters";
import { SavedSearchItem } from "@/app/hooks/useSavedSearches";
import { cn } from "@/app/utils/cn";

export interface ActiveChip {
  id: string;
  label: string;
  onRemove: () => void;
}

interface ProductActiveFiltersProps {
  isPresetActive: (presetId: string) => boolean;
  onApplyPreset: (presetId: string) => void;
  savedSearches: SavedSearchItem[];
  onApplySavedSearch: (item: SavedSearchItem) => void;
  onDeleteSavedSearch: (id: string) => void;
  activeChips: ActiveChip[];
  onOpenFiltersSheet: () => void;
}

export default function ProductActiveFilters({
  isPresetActive,
  onApplyPreset,
  savedSearches,
  onApplySavedSearch,
  onDeleteSavedSearch,
  activeChips,
  onOpenFiltersSheet,
}: ProductActiveFiltersProps) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] space-y-2.5 pt-1 pb-4">
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        {QUICK_SEARCH_PRESETS.map((preset) => {
          const active = isPresetActive(preset.id);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.id)}
              className={cn(
                "shrink-0 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "border-[#2563eb] bg-[#2563eb] text-white"
                  : "border-[var(--c-line)] bg-white text-[#11161e] hover:border-[#2563eb]",
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {savedSearches.length > 0 && (
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--c-muted)] mr-1">
            <LuBookmark className="h-3.5 w-3.5 text-[#2563eb]" />
            Saved:
          </span>
          {savedSearches.map((item) => (
            <span
              key={item.id}
              className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#bfdbfe] bg-[#eff6ff] pl-2.5 pr-1 py-1 text-xs font-medium text-[#1d4ed8]"
            >
              <button
                type="button"
                onClick={() => onApplySavedSearch(item)}
                className="hover:underline cursor-pointer"
              >
                {item.name}
              </button>
              <button
                type="button"
                onClick={() => onDeleteSavedSearch(item.id)}
                aria-label={`Remove saved search ${item.name}`}
                className="flex h-4.5 w-4.5 items-center justify-center rounded-sm text-[#1d4ed8] hover:bg-white/60 cursor-pointer"
              >
                <LuX className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {activeChips.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 pt-0.5"
          aria-label="Active filters"
        >
          {activeChips.map((chip) => (
            <span
              key={chip.id}
              className="inline-flex items-center gap-1 rounded-sm border border-[#11161e]/15 bg-[#efede6] py-1 pl-2.5 pr-1 text-xs font-medium text-[#11161e]"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove filter ${chip.label}`}
                className="flex h-4.5 w-4.5 items-center justify-center rounded-sm text-[var(--c-muted)] hover:bg-white hover:text-[#11161e] cursor-pointer"
              >
                <LuX className="h-3 w-3" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onOpenFiltersSheet}
            className="inline-flex items-center gap-1 rounded-sm border border-[var(--c-line-strong)] bg-white px-2.5 py-1 text-xs font-medium text-[#11161e] hover:border-[#2563eb] cursor-pointer"
          >
            <LuSlidersHorizontal className="h-3 w-3" />
            Adjust
          </button>
        </div>
      )}
    </div>
  );
}
