import { cache } from "react";
import { unstable_cache } from "next/cache";
import { Product } from "@/app/data";
import { connectDB } from "@/app/utils/db";
import { ProductModel } from "@/app/models/Product";

interface RawProductDoc {
  _id?: { toString(): string };
  id?: string;
  name?: string;
  category?: Product["category"];
  price?: number;
  rating?: number;
  reviewsCount?: number;
  video?: string;
  description?: string;
  isNew?: boolean;
  isPopular?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

function toIsoString(value?: Date | string): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
}

export function serializeProduct(p: RawProductDoc): Product {
  const createdAt = toIsoString(p.createdAt);
  const updatedAt = toIsoString(p.updatedAt);

  return {
    id: p.id || p._id?.toString() || "",
    name: p.name || "",
    category: p.category || "Utilities",
    price: p.price ?? 0,
    rating: p.rating ?? 0,
    reviewsCount: p.reviewsCount ?? 0,
    video: p.video || "",
    description: p.description || "",
    isNew: p.isNew ?? false,
    isPopular: p.isPopular ?? false,
    ...(createdAt ? { createdAt } : {}),
    ...(updatedAt ? { updatedAt } : {}),
  };
}

export async function fetchAllProductsFromDB(): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({})
    .select(
      "id name category price rating reviewsCount video description isNew isPopular createdAt updatedAt",
    )
    .sort({ isNew: -1, createdAt: -1 })
    .lean<RawProductDoc[]>();

  return docs.map(serializeProduct);
}

const getCachedProducts = unstable_cache(
  async () => {
    try {
      return await fetchAllProductsFromDB();
    } catch (error) {
      console.error("Error retrieving products from MongoDB:", error);
      return [] as Product[];
    }
  },
  ["products-catalog"],
  {
    tags: ["products"],
    revalidate: 3600,
  },
);

/**
 * Per-request deduplicated + cross-request cached product catalog loader.
 * Immediately invalidated on create/update/delete via `revalidateTag("products", { expire: 0 })`.
 */
export const getProductsServer = cache(async (): Promise<Product[]> => {
  return getCachedProducts();
});
