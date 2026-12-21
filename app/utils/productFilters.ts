import { Product } from "@/app/data";

export type ProductSortKey =
  | "default"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "reviews"
  | "name-asc";

export interface ProductFilterState {
  search: string;
  category: string;
  minPrice: number;
  maxPrice: number | null;
  minRating: number;
  newOnly: boolean;
  popularOnly: boolean;
  sortBy: ProductSortKey;
}

export const DEFAULT_PRODUCT_FILTERS: ProductFilterState = {
  search: "",
  category: "All",
  minPrice: 0,
  maxPrice: null,
  minRating: 0,
  newOnly: false,
  popularOnly: false,
  sortBy: "default",
};

export const SORT_LABELS: Record<ProductSortKey, string> = {
  default: "Featured",
  newest: "Newest First",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Highest Rating",
  reviews: "Most Reviewed",
  "name-asc": "Name: A–Z",
};

export const PRICE_PRESETS: {
  id: string;
  label: string;
  min: number;
  max: number | null;
}[] = [
  { id: "any", label: "Any Price", min: 0, max: null },
  { id: "under-499", label: "Under ₹499", min: 0, max: 499 },
  { id: "500-999", label: "₹500 – ₹999", min: 500, max: 999 },
  { id: "1000-2499", label: "₹1,000 – ₹2,499", min: 1000, max: 2499 },
  { id: "2500-plus", label: "₹2,500+", min: 2500, max: null },
];

export const RATING_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Any Rating" },
  { value: 3, label: "3.0★ & up" },
  { value: 4, label: "4.0★ & up" },
  { value: 4.5, label: "4.5★ & up" },
];

export const QUICK_SEARCH_PRESETS: {
  id: string;
  label: string;
}[] = [
  { id: "new-arrivals", label: "New Arrivals" },
  { id: "bestsellers", label: "Bestsellers" },
  { id: "under-499", label: "Under ₹499" },
  { id: "budget-999", label: "Under ₹999" },
  { id: "top-rated", label: "Top Rated (4.5★+)" },
];

const VALID_CATEGORIES = new Set(["All", "Dresses", "Jewellery", "Utilities"]);
const VALID_SORTS = new Set<ProductSortKey>([
  "default",
  "newest",
  "price-asc",
  "price-desc",
  "rating",
  "reviews",
  "name-asc",
]);

export function parseProductFilterParams(
  params: Pick<URLSearchParams, "get">,
): ProductFilterState {
  const next: ProductFilterState = { ...DEFAULT_PRODUCT_FILTERS };

  const rawCategory = params.get("category")?.trim();
  if (rawCategory && VALID_CATEGORIES.has(rawCategory)) {
    next.category = rawCategory;
  }

  const rawSearch = (params.get("q") ?? params.get("search") ?? "").trim();
  if (rawSearch) {
    next.search = rawSearch;
  }

  const rawMinPrice = Number(params.get("minPrice"));
  if (Number.isFinite(rawMinPrice) && rawMinPrice > 0) {
    next.minPrice = rawMinPrice;
  }

  const rawMaxPrice = params.get("maxPrice");
  if (rawMaxPrice !== null && rawMaxPrice.trim() !== "") {
    const parsedMax = Number(rawMaxPrice);
    if (Number.isFinite(parsedMax) && parsedMax > 0) {
      next.maxPrice = parsedMax;
    }
  }

  const rawMinRating = Number(params.get("minRating"));
  if (Number.isFinite(rawMinRating) && rawMinRating > 0 && rawMinRating <= 5) {
    next.minRating = rawMinRating;
  }

  if (params.get("new") === "1") next.newOnly = true;
  if (params.get("popular") === "1") next.popularOnly = true;

  const rawSort = params.get("sort")?.trim() as ProductSortKey | undefined;
  if (rawSort && VALID_SORTS.has(rawSort)) {
    next.sortBy = rawSort;
  }

  return next;
}

export function buildProductFilterQuery(filters: ProductFilterState): string {
  const params = new URLSearchParams();

  if (filters.category && filters.category !== "All") {
    params.set("category", filters.category);
  }
  const trimmedSearch = filters.search.trim();
  if (trimmedSearch) {
    params.set("q", trimmedSearch);
  }
  if (filters.minPrice > 0) {
    params.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== null && filters.maxPrice > 0) {
    params.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.minRating > 0) {
    params.set("minRating", String(filters.minRating));
  }
  if (filters.newOnly) {
    params.set("new", "1");
  }
  if (filters.popularOnly) {
    params.set("popular", "1");
  }
  if (filters.sortBy !== "default") {
    params.set("sort", filters.sortBy);
  }

  return params.toString();
}

export function applyProductFilters(
  products: Product[],
  filters: ProductFilterState,
): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== "All" && product.category !== filters.category) {
      return false;
    }

    if (query) {
      const matchesName = product.name.toLowerCase().includes(query);
      const matchesDesc = product.description.toLowerCase().includes(query);
      const matchesCategory = product.category.toLowerCase().includes(query);
      const matchesId = product.id.toLowerCase().includes(query);
      if (!matchesName && !matchesDesc && !matchesCategory && !matchesId) {
        return false;
      }
    }

    if (filters.minPrice > 0 && product.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }
    if (filters.minRating > 0 && product.rating < filters.minRating) {
      return false;
    }
    if (filters.newOnly && !product.isNew) {
      return false;
    }
    if (filters.popularOnly && !product.isPopular) {
      return false;
    }

    return true;
  });

  if (filters.sortBy === "default") {
    return filtered;
  }

  return filtered.toSorted((a, b) => {
    switch (filters.sortBy) {
      case "newest": {
        const ta = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const tb = new Date(b.updatedAt || b.createdAt || 0).getTime();
        if (tb !== ta) return tb - ta;
        return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
      }
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
      case "reviews":
        return b.reviewsCount - a.reviewsCount || b.rating - a.rating;
      case "name-asc":
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });
}

export function formatPriceRangeLabel(
  minPrice: number,
  maxPrice: number | null,
): string {
  if (minPrice > 0 && maxPrice !== null) {
    return `₹${minPrice.toLocaleString("en-IN")} – ₹${maxPrice.toLocaleString("en-IN")}`;
  }
  if (minPrice > 0) {
    return `₹${minPrice.toLocaleString("en-IN")}+`;
  }
  if (maxPrice !== null) {
    return `Up to ₹${maxPrice.toLocaleString("en-IN")}`;
  }
  return "Any Price";
}

export function countActiveFilters(
  filters: ProductFilterState,
  includeCategory = true,
): number {
  return [
    includeCategory && filters.category !== "All",
    filters.search.trim().length > 0,
    filters.minPrice > 0 || filters.maxPrice !== null,
    filters.minRating > 0,
    filters.newOnly,
    filters.popularOnly,
    filters.sortBy !== "default",
  ].filter(Boolean).length;
}
