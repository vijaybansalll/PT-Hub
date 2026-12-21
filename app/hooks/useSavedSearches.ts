"use client";

import { useCallback, useSyncExternalStore } from "react";
import { ProductFilterState } from "@/app/utils/productFilters";

export interface SavedSearchItem {
  id: string;
  name: string;
  filters: ProductFilterState;
  createdAt: string;
}

const STORAGE_KEY = "pt-hub-saved-searches";
const EVENT_NAME = "pt-hub-saved-searches-updated";
const EMPTY_LIST: SavedSearchItem[] = [];

let cachedRaw: string | null = null;
let cachedParsed: SavedSearchItem[] = EMPTY_LIST;

function readSavedSearches(): SavedSearchItem[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_LIST;
      return EMPTY_LIST;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? (parsed as SavedSearchItem[]) : EMPTY_LIST;
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

function writeSavedSearches(items: SavedSearchItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    cachedRaw = raw;
    cachedParsed = items;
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

export function useSavedSearches() {
  const savedSearches = useSyncExternalStore(
    subscribe,
    readSavedSearches,
    () => EMPTY_LIST,
  );

  const saveSearch = useCallback((name: string, filters: ProductFilterState) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const current = readSavedSearches();
    const newItem: SavedSearchItem = {
      id: `srch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      filters: { ...filters },
      createdAt: new Date().toISOString(),
    };
    writeSavedSearches([newItem, ...current].slice(0, 8));
  }, []);

  const deleteSavedSearch = useCallback((id: string) => {
    const current = readSavedSearches();
    writeSavedSearches(current.filter((item) => item.id !== id));
  }, []);

  return {
    savedSearches,
    saveSearch,
    deleteSavedSearch,
  };
}
