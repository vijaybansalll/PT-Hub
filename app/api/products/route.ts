import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/app/utils/db";
import { ProductModel } from "@/app/models/Product";
import { checkSession } from "@/app/utils/auth";
import { fetchAllProductsFromDB, serializeProduct } from "@/app/utils/productsServer";

export const dynamic = "force-dynamic";

const createProductSchema = z.object({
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

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

// GET /api/products - Get all products
export async function GET() {
  try {
    const formattedProducts = await fetchAllProductsFromDB();
    return NextResponse.json(formattedProducts, {
      headers: {
        "Cache-Control": "no-store, must-revalidate",
      },
    });
  } catch (error: unknown) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch products") },
      { status: 500 },
    );
  }
}

// POST /api/products - Create a new product (Protected)
export async function POST(request: Request) {
  try {
    const isAuthed = await checkSession();
    if (!isAuthed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await request.json();
    const parsed = createProductSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 },
      );
    }

    await connectDB();

    const randomId = "prod_" + Math.random().toString(36).substring(2, 11);
    const created = await ProductModel.create({
      id: randomId,
      ...parsed.data,
    });

    revalidateTag("products", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath("/favorites");

    return NextResponse.json(serializeProduct(created.toObject()), {
      status: 201,
    });
  } catch (error: unknown) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to create product") },
      { status: 500 },
    );
  }
}
