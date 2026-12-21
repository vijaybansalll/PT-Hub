import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/app/utils/db";
import { ProductModel } from "@/app/models/Product";
import { checkSession } from "@/app/utils/auth";
import {
  deleteCloudinaryVideo,
  type CloudinaryDeleteResult,
} from "@/app/utils/cloudinary";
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

// GET /api/products/[id] - Get a single product
export async function GET(
  _request: Request,
  segmentData: { params: Params },
) {
  try {
    const { id } = await segmentData.params;
    await connectDB();

    const product = await ProductModel.findOne(
      buildProductLookupFilter(id),
    ).lean();

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(serializeProduct(product), {
      headers: {
        "Cache-Control": "no-store, must-revalidate",
      },
    });
  } catch (error: unknown) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch product") },
      { status: 500 },
    );
  }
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

    const filter = buildProductLookupFilter(id);
    const existing = await ProductModel.findOne(filter).lean();
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const updated = await ProductModel.findOneAndUpdate(
      filter,
      { $set: parsed.data },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // If the video URL was replaced, remove the old Cloudinary asset when unused
    if (existing.video && existing.video !== parsed.data.video) {
      const stillInUse = await ProductModel.exists({ video: existing.video });
      if (!stillInUse) {
        await deleteCloudinaryVideo(existing.video);
      }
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

    let cloudinaryResult: CloudinaryDeleteResult = {
      deleted: false,
      status: "skipped",
    };

    if (deleted.video) {
      const stillInUse = await ProductModel.exists({ video: deleted.video });
      if (!stillInUse) {
        cloudinaryResult = await deleteCloudinaryVideo(deleted.video);
      }
    }

    revalidateCatalog();

    return NextResponse.json({
      message: "Product deleted successfully",
      id,
      cloudinaryDeleted: cloudinaryResult.deleted,
      cloudinaryStatus: cloudinaryResult.status,
      ...(cloudinaryResult.error
        ? { cloudinaryError: cloudinaryResult.error }
        : {}),
    });
  } catch (error: unknown) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to delete product") },
      { status: 500 },
    );
  }
}
