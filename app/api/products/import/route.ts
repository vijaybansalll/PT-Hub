import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/app/utils/db";
import { ProductModel } from "@/app/models/Product";
import { checkSession } from "@/app/utils/auth";

const importRowSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(1, "Product name is required"),
  category: z.enum(["Utilities", "Jewellery", "Dresses"]),
  price: z.coerce.number().positive("Price must be greater than zero"),
  rating: z.coerce.number().min(0).max(5).optional().default(0),
  reviewsCount: z.coerce.number().int().min(0).optional().default(0),
  video: z.string().trim().min(1, "Product Video Lookbook is required"),
  description: z.string().trim().min(1, "Product description is required"),
  isNew: z.boolean().optional().default(false),
  isPopular: z.boolean().optional().default(false),
});

const importPayloadSchema = z.object({
  products: z
    .array(importRowSchema)
    .min(1, "At least one product row is required")
    .max(500, "Maximum 500 products can be imported at once"),
});

function generateProductId(): string {
  return "prod_" + Math.random().toString(36).substring(2, 11);
}

// POST /api/products/import - Bulk import/upsert products from CSV (Protected)
export async function POST(request: Request) {
  try {
    const isAuthed = await checkSession();
    if (!isAuthed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await request.json();
    const parsed = importPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid CSV payload" },
        { status: 400 },
      );
    }

    await connectDB();

    const operations = parsed.data.products.map((item) => {
      const productId = item.id && item.id.length > 0 ? item.id : generateProductId();
      return {
        updateOne: {
          filter: { id: productId },
          update: {
            $set: {
              id: productId,
              name: item.name,
              category: item.category,
              price: item.price,
              rating: item.rating,
              reviewsCount: item.reviewsCount,
              video: item.video,
              description: item.description,
              isNew: item.isNew,
              isPopular: item.isPopular,
            },
          },
          upsert: true,
        },
      };
    });

    const result = await ProductModel.bulkWrite(operations, { ordered: false });

    revalidateTag("products", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath("/favorites");

    return NextResponse.json({
      success: true,
      createdCount: result.upsertedCount,
      updatedCount: result.modifiedCount,
      matchedCount: result.matchedCount,
      total: parsed.data.products.length,
    });
  } catch (error: unknown) {
    console.error("POST /api/products/import error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to import CSV products";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
