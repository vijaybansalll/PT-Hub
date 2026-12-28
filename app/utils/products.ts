import { Product } from "@/app/data";

let inflightRequest: Promise<Product[]> | null = null;
let inflightToken = 0;

/**
 * Fetches the live product catalog on the client with `cache: "no-store"`
 * and in-flight deduplication so concurrent mounts share one fresh request
 * without serving stale deleted products across navigations or tabs.
 */
export async function getProducts(options?: {
  forceRefresh?: boolean;
}): Promise<Product[]> {
  const forceRefresh = options?.forceRefresh ?? false;

  if (!forceRefresh && inflightRequest) {
    return inflightRequest;
  }

  const token = ++inflightToken;
  const requestPromise = (async () => {
    try {
      const res = await fetch("/api/products", {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("Failed to fetch products from API");
      }
      return (await res.json()) as Product[];
    } catch (error) {
      console.error("Error fetching products from API:", error);
      return [];
    } finally {
      if (inflightToken === token) {
        inflightRequest = null;
      }
    }
  })();

  inflightRequest = requestPromise;
  return requestPromise;
}

export function invalidateClientProductsCache(): void {
  inflightToken += 1;
  inflightRequest = null;
}
