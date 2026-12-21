"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { Product } from "@/app/data";

const STORAGE_KEY = "pt-hub-recently-viewed";
const EVENT_NAME = "pt-hub-recently-viewed-updated";
const MAX_RECENT = 8;
const EMPTY_IDS: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_IDS;

function readRecentIds(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_IDS;
      return EMPTY_IDS;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : EMPTY_IDS;
    return cachedParsed;
  } catch {
    return EMPTY_IDS;
  }
}

function writeRecentIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(ids);
    cachedRaw = raw;
    cachedParsed = ids;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(EVENT_NAME, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(EVENT_NAME, handler);
  };
}

export function useRecentlyViewed(products: Product[]) {
  const recentIds = useSyncExternalStore(
    subscribe,
    readRecentIds,
    () => EMPTY_IDS,
  );

  const recordViewed = useCallback((productId: string) => {
    if (!productId) return;
    const current = readRecentIds();
    const next = [productId, ...current.filter((id) => id !== productId)].slice(
      0,
      MAX_RECENT,
    );
    writeRecentIds(next);
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    writeRecentIds([]);
  }, []);

  const recentProducts = useMemo(() => {
    if (recentIds.length === 0 || products.length === 0) return [];
    const byId = new Map(products.map((p) => [p.id, p]));
    return recentIds
      .map((id) => byId.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [recentIds, products]);

  return {
    recentProducts,
    recordViewed,
    clearRecentlyViewed,
  };
}
