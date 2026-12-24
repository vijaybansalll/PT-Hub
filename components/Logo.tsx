import React from "react";
import Link from "next/link";
import { HiMiniShoppingBag } from "react-icons/hi2";
import { cn } from "@/app/utils/cn";

interface LogoProps {
  className?: string;
  showText?: boolean;
  inverted?: boolean;
}

export default function Logo({
  className = "",
  showText = true,
  inverted = false,
}: LogoProps) {
  return (
    <Link href="/" aria-label="ptHub home">
      <div className={cn("flex items-center gap-1 select-none", className)}>
        <HiMiniShoppingBag
          aria-hidden="true"
          className={cn(
            "size-5.5 sm:size-6 md:size-8 transition-colors duration-300",
            inverted ? "text-sky-600" : "text-blue-600",
          )}
        />

        {showText && (
          <span
            className={cn(
              "font-bold tracking-tight text-lg sm:text-xl md:text-2xl font-sans transition-colors duration-300",
              inverted ? "text-white" : "text-neutral-800",
            )}
          >
            pt
            <span
              className={cn(
                "font-light transition-colors duration-300",
                inverted ? "text-blue-100" : "text-neutral-800",
              )}
            >
              Hub
            </span>
          </span>
        )}
      </div>
    </Link>
  );
}
