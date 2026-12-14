"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  PiDressDuotone,
  PiSketchLogoDuotone,
  PiMagicWandDuotone,
} from "react-icons/pi";
import { cn } from "@/app/utils/cn";

interface CategoryCardItem {
  key: string;
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColorClass: string;
}

const SHOWCASE_CATEGORIES: CategoryCardItem[] = [
  {
    key: "Dresses",
    title: "Dresses",
    href: "/products?category=Dresses",
    icon: PiDressDuotone,
    iconColorClass: "text-blue-600",
  },
  {
    key: "Jewellery",
    title: "Jewellery",
    href: "/products?category=Jewellery",
    icon: PiSketchLogoDuotone,
    iconColorClass: "text-indigo-600",
  },
  {
    key: "Utilities",
    title: "Utilities",
    href: "/products?category=Utilities",
    icon: PiMagicWandDuotone,
    iconColorClass: "text-sky-600",
  },
];

export default function CategoryShowcase() {
  return (
    <section
      aria-label="Product Categories"
      className="mx-auto max-w-2xl px-3.5 sm:px-6 pt-5 sm:pt-8 pb-2 sm:pb-4"
    >
      <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
        {SHOWCASE_CATEGORIES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
            >
              <Link
                href={item.href}
                className="group flex flex-col items-center justify-center gap-2 sm:gap-3 rounded-2xl bg-white border border-slate-200/75 px-3 py-4 sm:px-6 sm:py-6 shadow-[0_4px_18px_rgba(15,23,42,0.05)] hover:shadow-[0_8px_26px_rgba(37,99,235,0.12)] hover:border-blue-300 transition-all duration-200"
              >
                <Icon
                  className={cn(
                    "h-9 w-9 sm:h-12 sm:w-12 transition-transform duration-200 group-hover:scale-110",
                    item.iconColorClass,
                  )}
                />
                <span className="text-xs sm:text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
