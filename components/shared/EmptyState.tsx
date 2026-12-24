import React from "react";
import { cn } from "@/app/utils/cn";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actions?: React.ReactNode;
  className?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  actions,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-dashed border-[var(--c-line-strong)] bg-white/75 px-6 py-16 sm:py-20 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mb-4 text-[var(--c-muted)]" aria-hidden="true">
          {icon}
        </div>
      )}
      <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#11161e]">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm text-[var(--c-muted)] leading-relaxed">
        {description}
      </p>
      {actions && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  );
}
