"use client";

import { LuHeart } from "react-icons/lu";
import { cn } from "@/app/utils/cn";

interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: "sm" | "md";
  variant?: "overlay" | "surface";
  label?: string;
  className?: string;
}

export default function FavoriteButton({
  isFavorite,
  onToggle,
  size = "md",
  variant = "overlay",
  label,
  className,
}: FavoriteButtonProps) {
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const boxClass = size === "sm" ? "h-8 w-8" : "h-9 w-9";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle(e);
      }}
      aria-label={
        isFavorite ? "Remove from wishlist" : "Save to wishlist"
      }
      aria-pressed={isFavorite}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-full transition-[background-color,color,transform,border-color] duration-200 cursor-pointer active:scale-90",
        label ? "px-5 h-12 text-sm font-medium rounded-sm border" : boxClass,
        isFavorite
          ? variant === "overlay"
            ? "bg-[#2563eb] text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.55)]"
            : label
              ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
              : "bg-[#2563eb] text-white"
          : variant === "overlay"
            ? "bg-white/88 text-[#11161e] ring-1 ring-[#11161e]/8 backdrop-blur-xs hover:bg-white hover:text-[#2563eb]"
            : label
              ? "border-[var(--c-line-strong)] bg-white text-[#11161e] hover:border-[#2563eb]"
              : "bg-[#f6f5f1] text-[#11161e]/75 hover:bg-[#eff6ff] hover:text-[#2563eb]",
        className,
      )}
    >
      <LuHeart
        className={cn(
          iconClass,
          isFavorite && (variant === "overlay" || !label ? "fill-white" : "fill-[#2563eb]"),
        )}
      />
      {label && <span>{label}</span>}
    </button>
  );
}
