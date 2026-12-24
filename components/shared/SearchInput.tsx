"use client";

import { LuSearch, LuX } from "react-icons/lu";
import { cn } from "@/app/utils/cn";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel = "Search products",
  onFocus,
  onBlur,
  className,
}: SearchInputProps) {
  return (
    <div className={cn("relative", className)}>
      <LuSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--c-muted)] z-10" />
      <input
        type="text"
        value={value}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 w-full rounded-sm border border-[var(--c-line-strong)] bg-white pl-10 pr-9 text-sm text-[#11161e] placeholder:text-[var(--c-muted)] focus:border-[#2563eb] focus:outline-none transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-sm text-[var(--c-muted)] hover:text-[#11161e] cursor-pointer"
        >
          <LuX className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
