import { Product } from "@/app/data";

let inflightRequest: Promise<Product[]> | null = null;
let cachedProducts: Product[] | null = null;

/**
 * Fetches the product catalog on the client with automatic in-flight
 * deduplication so concurrent mounts share a single network request.
 */
export async function getProducts(options?: {
  forceRefresh?: boolean;
}): Promise<Product[]> {
  const forceRefresh = options?.forceRefresh ?? false;

  if (!forceRefresh && cachedProducts) {
    return cachedProducts;
  }

  if (!forceRefresh && inflightRequest) {
    return inflightRequest;
  }

  const requestPromise = (async () => {
    try {
      const res = await fetch("/api/products", {
        cache: forceRefresh ? "no-store" : "default",
      });
      if (!res.ok) {
        throw new Error("Failed to fetch products from API");
      }
      const data = (await res.json()) as Product[];
      cachedProducts = data;
      return data;
    } catch (error) {
      console.error("Error fetching products from API:", error);
      return cachedProducts ?? [];
    } finally {
      inflightRequest = null;
    }
  })();

  inflightRequest = requestPromise;
  return requestPromise;
}

export function invalidateClientProductsCache(): void {
  cachedProducts = null;
  inflightRequest = null;
}
