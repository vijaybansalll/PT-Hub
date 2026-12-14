export type CategoryKey = "All" | "Dresses" | "Jewellery" | "Utilities";

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  shortLabel: string;
  tagline: string;
  description: string;
  badgeClass: string;
  dotClass: string;
  cardBgClass: string;
  accentClass: string;
}

export const CATEGORY_LIST: CategoryKey[] = [
  "All",
  "Dresses",
  "Jewellery",
  "Utilities",
];

export const CATEGORY_META: Record<CategoryKey, CategoryMeta> = {
  All: {
    key: "All",
    label: "All Collections",
    shortLabel: "All",
    tagline: "Curated Boutique",
    description:
      "Every trending find across women's dresses, artificial jewellery, and smart Chinese utilities.",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
    dotClass: "bg-blue-600",
    cardBgClass: "from-blue-50 via-sky-50 to-indigo-50",
    accentClass: "text-blue-700",
  },
  Dresses: {
    key: "Dresses",
    label: "Women's Dresses",
    shortLabel: "Dresses",
    tagline: "Effortless Silhouettes",
    description:
      "Graceful daily wear, festive suits, and statement dresses crafted in breathable, flattering fabrics.",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200/80",
    dotClass: "bg-sky-600",
    cardBgClass: "from-sky-50 via-blue-50 to-indigo-50",
    accentClass: "text-sky-700",
  },
  Jewellery: {
    key: "Jewellery",
    label: "Artificial Jewellery",
    shortLabel: "Jewellery",
    tagline: "Radiant Statements",
    description:
      "Lightweight kundan, pearl drops, and modern imitation sets designed to catch every light.",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200/80",
    dotClass: "bg-indigo-600",
    cardBgClass: "from-indigo-50 via-blue-50 to-slate-50",
    accentClass: "text-indigo-700",
  },
  Utilities: {
    key: "Utilities",
    label: "Chinese Finds",
    shortLabel: "Chinese Finds",
    tagline: "Clever Everyday Living",
    description:
      "Viral Chinese home organizers, smart beauty & kitchen helpers, and clever space-saving tools.",
    badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
    dotClass: "bg-cyan-600",
    cardBgClass: "from-cyan-50 via-sky-50 to-blue-50",
    accentClass: "text-cyan-800",
  },
};

export function getCategoryMeta(category: string): CategoryMeta {
  if (category in CATEGORY_META) {
    return CATEGORY_META[category as CategoryKey];
  }
  return CATEGORY_META.All;
}
