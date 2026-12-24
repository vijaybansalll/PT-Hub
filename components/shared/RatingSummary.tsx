import { LuStar } from "react-icons/lu";
import { cn } from "@/app/utils/cn";

interface RatingSummaryProps {
  rating: number;
  reviewsCount?: number;
  className?: string;
}

export default function RatingSummary({
  rating,
  reviewsCount,
  className,
}: RatingSummaryProps) {
  if (!rating || rating <= 0) return null;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 text-xs text-[var(--c-muted)] tabular-nums",
        className,
      )}
    >
      <LuStar
        className="h-3 w-3 fill-[#8b6d43] text-[#8b6d43]"
        aria-hidden="true"
      />
      <span className="font-medium text-[#11161e]/90">
        {rating.toFixed(1)}
      </span>
      {typeof reviewsCount === "number" && reviewsCount > 0 && (
        <span>({reviewsCount})</span>
      )}
    </span>
  );
}
