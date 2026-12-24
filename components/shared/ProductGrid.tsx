"use client";

import ProductCard from "@/components/ProductCard";
import { Product } from "@/app/data";
import { cn } from "@/app/utils/cn";

interface ProductGridProps {
  products: Product[];
  favoriteSet: Set<string>;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onSelect: (product: Product) => void;
  layout?: "card" | "list";
  columns?: 3 | 4;
  keyPrefix?: string;
  className?: string;
}

export default function ProductGrid({
  products,
  favoriteSet,
  onToggleFavorite,
  onSelect,
  layout = "card",
  columns = 4,
  keyPrefix = "",
  className,
}: ProductGridProps) {
  return (
    <div
      className={cn(
        layout === "list"
          ? "grid grid-cols-1 gap-4"
          : columns === 3
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7"
            : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6",
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard
          key={keyPrefix ? `${keyPrefix}-${product.id}` : product.id}
          product={product}
          isFavorite={favoriteSet.has(product.id)}
          onToggleFavorite={onToggleFavorite}
          onSelect={onSelect}
          layout={layout}
        />
      ))}
    </div>
  );
}
