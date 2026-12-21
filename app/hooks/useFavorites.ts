import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { toast } from "sonner";
import { Product } from "@/app/data";
import { getProducts } from "@/app/utils/products";

const FAVORITES_STORAGE_KEY = "aura-favorites";

export function useFavorites(knownProducts?: Product[]) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const favoritesRef = useRef<string[]>([]);

  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  useEffect(() => {
    const savedFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!savedFavs) return;

    try {
      const parsed = JSON.parse(savedFavs);
      if (!Array.isArray(parsed)) return;

      const filterValid = (productsList: Product[]) => {
        if (productsList.length === 0) {
          favoritesRef.current = parsed;
          setFavorites(parsed);
          return;
        }
        const validIds = new Set(productsList.map((p) => p.id));
        const validFavs = parsed.filter(
          (id): id is string => typeof id === "string" && validIds.has(id),
        );
        favoritesRef.current = validFavs;
        setFavorites(validFavs);
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(validFavs));
      };

      if (knownProducts && knownProducts.length > 0) {
        filterValid(knownProducts);
      } else {
        getProducts()
          .then(filterValid)
          .catch(() => {
            favoritesRef.current = parsed;
            setFavorites(parsed);
          });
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

      const current = favoritesRef.current;
      const exists = current.includes(productId);
      const updated = exists
        ? current.filter((id) => id !== productId)
        : [...current, productId];

      favoritesRef.current = updated;
      setFavorites(updated);
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));

      if (exists) {
        toast("Removed from Favourites", {
          id: `fav-${productId}`,
          icon: "💔",
        });
      } else {
        toast.success("Added to Favourites!", {
          id: `fav-${productId}`,
          icon: "💖",
        });
      }
    },
    [],
  );

  const clearFavorites = useCallback(() => {
    favoritesRef.current = [];
    setFavorites([]);
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([]));
  }, []);

  return { favorites, favoriteSet, setFavorites, toggleFavorite, clearFavorites };
}
