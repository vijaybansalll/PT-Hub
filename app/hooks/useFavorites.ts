import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Product } from "@/app/data";
import { getProducts } from "@/app/utils/products";

const FAVORITES_STORAGE_KEY = "aura-favorites";

export function useFavorites(knownProducts?: Product[]) {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const savedFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!savedFavs) return;

    try {
      const parsed = JSON.parse(savedFavs);
      if (!Array.isArray(parsed)) return;

      const filterValid = (productsList: Product[]) => {
        if (productsList.length === 0) {
          setFavorites(parsed);
          return;
        }
        const validIds = new Set(productsList.map((p) => p.id));
        const validFavs = parsed.filter(
          (id): id is string => typeof id === "string" && validIds.has(id),
        );
        setFavorites(validFavs);
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(validFavs));
      };

      if (knownProducts && knownProducts.length > 0) {
        filterValid(knownProducts);
      } else {
        getProducts()
          .then(filterValid)
          .catch(() => setFavorites(parsed));
      }
    } catch (e) {
      console.error("Error loading favorites", e);
    }
  }, [knownProducts]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const toggleFavorite = useCallback(
    (productId: string, e?: React.MouseEvent) => {
      if (e) {
        e.stopPropagation();
      }

      setFavorites((prev) => {
        const exists = prev.includes(productId);
        const updated = exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];

        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));

        if (exists) {
          toast("Removed from Favourites", { icon: "💔" });
        } else {
          toast.success("Added to Favourites!", { icon: "💖" });
        }

        return updated;
      });
    },
    [],
  );

  return { favorites, favoriteSet, setFavorites, toggleFavorite };
}
