import React from "react";
import { cn } from "@/app/utils/cn";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  borderColor?: string;
  iconBg?: string;
  iconColor?: string;
  subtitleColor?: string;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconColor = "text-slate-500",
  subtitleColor = "text-slate-400",
}: StatCardProps) {
  return (
    <div className="group rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4.5 flex flex-col justify-between transition-all duration-200 shadow-[0_1px_3px_0_rgba(15,23,42,0.03)] hover:border-blue-200 hover:shadow-md hover:shadow-blue-950/5">
      <div className="flex flex-row items-center justify-between space-y-0 gap-2">
        <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        <div
          className={cn(
            "shrink-0 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 transition-transform duration-200 group-hover:scale-105",
            iconColor,
          )}
        >
          {React.cloneElement(
            icon as React.ReactElement<{ className?: string }>,
            { className: "w-4 h-4 sm:w-4.5 sm:h-4.5" },
          )}
        </div>
      </div>
      <div className="mt-2 sm:mt-2.5">
        <div className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-none tabular-nums">
          {value}
        </div>
        <p
          className={cn(
            "text-[10px] sm:text-[11px] mt-1.5 sm:mt-2 font-medium leading-none",
            subtitleColor,
          )}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}
