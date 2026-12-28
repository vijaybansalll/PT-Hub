import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/app/utils/db";
import { ProductModel } from "@/app/models/Product";
import { checkSession } from "@/app/utils/auth";
import { deleteCloudinaryVideo } from "@/app/utils/cloudinary";

const bulkPatchSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one product"),
  updates: z
    .object({
      category: z.enum(["Utilities", "Jewellery", "Dresses"]).optional(),
      isNew: z.boolean().optional(),
      isPopular: z.boolean().optional(),
    })
    .refine(
      (data) =>
        data.category !== undefined ||
        data.isNew !== undefined ||
        data.isPopular !== undefined,
      { message: "Provide at least one field to update" },
    ),
});

const bulkDeleteSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one product"),
});

function revalidateCatalog(): void {
  revalidateTag("products", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/favorites");
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function buildBulkLookupFilter(ids: string[]) {
  const objectIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
  if (objectIds.length === 0) {
    return { id: { $in: ids } };
  }
  return {
    $or: [{ id: { $in: ids } }, { _id: { $in: objectIds } }],
  };
}

// PATCH /api/products/bulk - Bulk update selected products (Protected)
export async function PATCH(request: Request) {
  try {
    const isAuthed = await checkSession();
    if (!isAuthed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await request.json();
    const parsed = bulkPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid bulk update payload" },
        { status: 400 },
      );
    }

    const { ids, updates } = parsed.data;
    const setPayload: Record<string, unknown> = {};
    if (updates.category !== undefined) setPayload.category = updates.category;
    if (updates.isNew !== undefined) setPayload.isNew = updates.isNew;
    if (updates.isPopular !== undefined) setPayload.isPopular = updates.isPopular;

    await connectDB();

    const result = await ProductModel.updateMany(
      buildBulkLookupFilter(ids),
      { $set: setPayload },
    );

    revalidateCatalog();

    return NextResponse.json({
      message: "Products updated successfully",
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    });
  } catch (error: unknown) {
    console.error("PATCH /api/products/bulk error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to update selected products") },
      { status: 500 },
    );
  }
}

// DELETE /api/products/bulk - Bulk delete selected products + unused Cloudinary videos (Protected)
export async function DELETE(request: Request) {
  try {
    const isAuthed = await checkSession();
    if (!isAuthed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await request.json();
    const parsed = bulkDeleteSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid bulk delete payload" },
        { status: 400 },
      );
    }

    const { ids } = parsed.data;
    await connectDB();

    const filter = buildBulkLookupFilter(ids);
    const existing = await ProductModel.find(filter)
      .select("id video")
      .lean<{ id: string; video?: string }[]>();

    if (existing.length === 0) {
      return NextResponse.json(
        { error: "No matching products found" },
        { status: 404 },
      );
    }

    const deleteResult = await ProductModel.deleteMany(filter);

    const candidateVideos = Array.from(
      new Set(
        existing
          .map((item) => item.video?.trim())
          .filter((url): url is string => Boolean(url)),
      ),
    );

    let cloudinaryDeletedCount = 0;
    let cloudinaryFailedCount = 0;

    for (const videoUrl of candidateVideos) {
      const stillInUse = await ProductModel.exists({ video: videoUrl });
      if (stillInUse) continue;

      const cloudResult = await deleteCloudinaryVideo(videoUrl);
      if (cloudResult.status === "ok") {
        cloudinaryDeletedCount += 1;
      } else if (cloudResult.status === "error") {
        cloudinaryFailedCount += 1;
      }
    }

    revalidateCatalog();

    return NextResponse.json({
      message: "Selected products deleted successfully",
      deletedCount: deleteResult.deletedCount ?? existing.length,
      cloudinaryDeletedCount,
      cloudinaryFailedCount,
    });
  } catch (error: unknown) {
    console.error("DELETE /api/products/bulk error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to delete selected products") },
      { status: 500 },
    );
  }
}
