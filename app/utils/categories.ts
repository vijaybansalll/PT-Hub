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
  image: string;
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
    tagline: "Complete Showroom",
    description:
      "Every piece across women's dresses, artificial jewellery, and smart Chinese home finds, filmed before listing.",
    badgeClass: "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]",
    dotClass: "bg-[#2563eb]",
    cardBgClass: "from-[#f6f5f1] via-[#edf1f5] to-[#eff6ff]",
    accentClass: "text-[#2563eb]",
    image: "/assets/images/bg-hero.jpg",
  },
  Dresses: {
    key: "Dresses",
    label: "Women's Dresses",
    shortLabel: "Dresses",
    tagline: "Fabric & Silhouette",
    description:
      "Daily wear sets, pastel suits, and festive dresses chosen for breathable drape and clean stitching.",
    badgeClass: "bg-[#eff1f4] text-[#2c3c4f] border-[#d3dce5]",
    dotClass: "bg-[#365573]",
    cardBgClass: "from-[#f5f3ee] via-[#eceff2] to-[#e4e9ee]",
    accentClass: "text-[#2c3c4f]",
    image: "/assets/images/bg-dresses.jpg",
  },
  Jewellery: {
    key: "Jewellery",
    label: "Artificial Jewellery",
    shortLabel: "Jewellery",
    tagline: "Kundan & Pearl Finish",
    description:
      "Lightweight kundan necklaces, pearl drops, and matching earrings filmed in natural light for true shine.",
    badgeClass: "bg-[#f5efe6] text-[#6d532d] border-[#dfd0b8]",
    dotClass: "bg-[#8b6d43]",
    cardBgClass: "from-[#f8f5ef] via-[#f2ede4] to-[#eae2d5]",
    accentClass: "text-[#6d532d]",
    image: "/assets/images/bg-jewellery.jpg",
  },
  Utilities: {
    key: "Utilities",
    label: "Chinese Finds",
    shortLabel: "Chinese Finds",
    tagline: "Clever Everyday Living",
    description:
      "Home storage organizers, kitchen helpers, and compact desk tools inspected personally before dispatch.",
    badgeClass: "bg-[#e8eff3] text-[#1e435a] border-[#c4d6e1]",
    dotClass: "bg-[#245976]",
    cardBgClass: "from-[#f2f5f7] via-[#e7eef2] to-[#dde7ed]",
    accentClass: "text-[#1e435a]",
    image: "/assets/images/bg-chinese-finds.jpg",
  },
};

export function getCategoryMeta(category: string): CategoryMeta {
  if (category in CATEGORY_META) {
    return CATEGORY_META[category as CategoryKey];
  }
  return CATEGORY_META.All;
}
