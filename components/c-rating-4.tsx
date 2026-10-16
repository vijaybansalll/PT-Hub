"use client";

import { Rating } from "@/components/reui/rating";
import { cn } from "@/lib/utils";

interface CRating4Props {
  value: number;
  onChange: (rating: number) => void;
  className?: string;
  size?: "sm" | "default" | "lg";
}

export function CRating4({
  value,
  onChange,
  className,
  size = "default",
}: CRating4Props) {
  return (
    <Rating
      rating={value}
      editable={true}
      onRatingChange={onChange}
      showValue={true}
      size={size}
      className={cn("flex items-center gap-2.5", className)}
      starClassName="min-w-8 text-neutral-700 font-semibold text-xs ml-1 select-none"
    />
  );
}

export default CRating4;
