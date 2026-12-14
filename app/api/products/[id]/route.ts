import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/app/utils/db";
import { ProductModel } from "@/app/models/Product";
import { checkSession } from "@/app/utils/auth";
import { deleteCloudinaryVideo } from "@/app/utils/cloudinary";
import { serializeProduct } from "@/app/utils/productsServer";

type Params = Promise<{ id: string }>;

const updateProductSchema = z.object({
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

function buildProductLookupFilter(id: string) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { $or: [{ id }, { _id: id }] };
  }
  return { id };
}

function revalidateCatalog(): void {
  revalidateTag("products", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/favorites");
}

// PUT /api/products/[id] - Update a product (Protected)
export async function PUT(
  request: Request,
  segmentData: { params: Params },
) {
  try {
    const isAuthed = await checkSession();
    if (!isAuthed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [{ id }, rawBody] = await Promise.all([
      segmentData.params,
      request.json(),
    ]);

    const parsed = updateProductSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 },
      );
    }

    await connectDB();

    const updated = await ProductModel.findOneAndUpdate(
      buildProductLookupFilter(id),
      { $set: parsed.data },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    revalidateCatalog();

    return NextResponse.json(serializeProduct(updated));
  } catch (error: unknown) {
    console.error("PUT /api/products/[id] error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to update product") },
      { status: 500 },
    );
  }
}

// DELETE /api/products/[id] - Delete a product (Protected)
export async function DELETE(
  _request: Request,
  segmentData: { params: Params },
) {
  try {
    const isAuthed = await checkSession();
    if (!isAuthed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await segmentData.params;

    await connectDB();

    const deleted = await ProductModel.findOneAndDelete(
      buildProductLookupFilter(id),
    ).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (deleted.video) {
      const stillInUse = await ProductModel.exists({ video: deleted.video });
      if (!stillInUse) {
        await deleteCloudinaryVideo(deleted.video);
      }
    }

    revalidateCatalog();

    return NextResponse.json({ message: "Product deleted successfully", id });
  } catch (error: unknown) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to delete product") },
      { status: 500 },
    );
  }
}
