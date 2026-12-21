"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuArrowLeft,
  LuIndianRupee,
  LuLogOut,
  LuUser,
  LuCheck,
  LuStar,
  LuPlay,
} from "react-icons/lu";
import { getCategoryMeta } from "@/app/utils/categories";
import { getVideoThumbnailUrl } from "@/app/utils/videoUrl";
import { cn } from "@/app/utils/cn";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Logo from "@/components/Logo";
import FormInput from "@/components/FormInput";
import VideoUploadInput from "@/components/input-12";
import RadioGroup07 from "@/components/radio-group-07";
import CRating4 from "@/components/c-rating-4";
import { Product } from "@/app/data";
import { invalidateClientProductsCache } from "@/app/utils/products";
import { invalidateClientSessionCache } from "@/app/utils/clientAuth";

type ProductCategory = "Utilities" | "Jewellery" | "Dresses";

interface AdminProductFormProps {
  mode: "create" | "edit";
  adminUser: {
    name: string;
    email: string;
  } | null;
  initialProduct?: Product;
}

export default function AdminProductForm({
  mode,
  adminUser,
  initialProduct,
}: AdminProductFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialProduct);

  // Form state
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category ?? "Utilities",
  );
  const [price, setPrice] = useState(
    initialProduct ? initialProduct.price.toString() : "",
  );
  const [rating, setRating] = useState(
    initialProduct ? initialProduct.rating.toString() : "4.5",
  );
  const [reviewsCount, setReviewsCount] = useState(
    initialProduct ? initialProduct.reviewsCount.toString() : "0",
  );
  const [video, setVideo] = useState(initialProduct?.video ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description ?? "",
  );
  const [isNew, setIsNew] = useState(
    initialProduct ? Boolean(initialProduct.isNew) : true,
  );
  const [isPopular, setIsPopular] = useState(
    initialProduct ? Boolean(initialProduct.isPopular) : false,
  );

  // Status & validation state
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [descriptionError, setDescriptionError] = useState(false);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        invalidateClientSessionCache();
        toast.success("Logged out successfully.");
        router.push("/login");
      } else {
        toast.error("Logout failed.");
      }
    } catch (err) {
      toast.error("Error logging out.");
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploadingVideo) return;

    const trimmedName = name.trim();
    const trimmedVideo = video.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName || !category || !price) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("Price must be a valid positive number.");
      return;
    }

    const ratingNum = parseFloat(rating || "0");
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      toast.error("Rating must be a number between 1 and 5.");
      return;
    }

    const reviewsNum = parseInt(reviewsCount || "0", 10);
    if (isNaN(reviewsNum) || reviewsNum < 0) {
      toast.error("Reviews count must be a non-negative integer.");
      return;
    }

    if (!trimmedVideo) {
      setVideoError(true);
      toast.error("Please upload a Product Video Lookbook.");
      return;
    }

    if (!trimmedDescription) {
      setDescriptionError(true);
      toast.error("Please enter a product description.");
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading(
      isEdit ? "Saving changes..." : "Creating product...",
    );

    try {
      const url =
        isEdit && initialProduct
          ? `/api/products/${encodeURIComponent(initialProduct.id)}`
          : "/api/products";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          category,
          price: priceNum,
          rating: ratingNum,
          reviewsCount: reviewsNum,
          video: trimmedVideo,
          description: trimmedDescription,
          isNew,
          isPopular,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        invalidateClientProductsCache();
        toast.success(
          isEdit
            ? "Product updated successfully!"
            : "Product created successfully!",
          { id: toastId },
        );
        router.push("/dashboard");
        router.refresh();
      } else {
        toast.error(data.error || "Operation failed.", { id: toastId });
      }
    } catch (err) {
      console.error("Failed to save product:", err);
      toast.error("Connection failed.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900 font-sans antialiased pb-12">
      {/* Top Admin Header */}
      <header className="border-b border-neutral-200 bg-white/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-13 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo className="scale-95 sm:scale-90" />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100/80 text-neutral-700 border border-neutral-200/60">
              <LuUser className="w-3.5 h-3.5 text-neutral-500" />
              <span className="text-xs font-semibold">
                {adminUser?.name || adminUser?.email}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="hover:text-red-600 hover:bg-red-50/50 transition-all cursor-pointer h-8 sm:h-9 px-2.5 sm:px-3 text-xs rounded-lg"
            >
              <LuLogOut className="w-3.5 h-3.5 mr-1 sm:mr-1.5" />
              <span>Log Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-8">
        {/* Back Link & Page Title */}
        <div className="mb-5 sm:mb-7">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-500 hover:text-blue-600 transition-colors"
          >
            <LuArrowLeft className="w-4 h-4" />
            <span>Back to Products Database</span>
          </Link>
          <h1 className="mt-2 text-xl sm:text-3xl font-bold tracking-tight text-neutral-900">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-neutral-500">
            {isEdit
              ? "Update this product's details, video lookbook, pricing, and visibility."
              : "Create a new product entry with an optimized video lookbook, pricing, and description."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {/* Left Column: Details & Ratings */}
          <div className="lg:col-span-2 space-y-5">
            <section className="rounded-2xl border border-neutral-200/80 bg-white p-4 sm:p-6 shadow-xs space-y-5">
              <div className="border-b border-neutral-100 pb-3">
                <h2 className="text-sm sm:text-base font-semibold text-neutral-900">
                  Product Information
                </h2>
                <p className="text-[11px] sm:text-xs text-neutral-400 mt-0.5">
                  Core details shoppers will see across the storefront.
                </p>
              </div>

              <div className="space-y-1.5 flex flex-col">
                <label className="text-xs font-semibold tracking-tight text-neutral-500">
                  Category *
                </label>
                <RadioGroup07
                  value={category}
                  onValueChange={(val) => setCategory(val as ProductCategory)}
                  options={[
                    { value: "Utilities", label: "Utilities" },
                    { value: "Jewellery", label: "Jewellery" },
                    { value: "Dresses", label: "Dresses" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  id="name"
                  label="Product Name *"
                  type="text"
                  placeholder="e.g. Kundan Pearl Necklace Set"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <FormInput
                  id="price"
                  label="Price (₹) *"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="499.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  icon={<LuIndianRupee className="w-3.5 h-3.5" />}
                />
              </div>

              <div className="space-y-1.5 flex flex-col">
                <label
                  htmlFor="description"
                  className="text-xs font-semibold tracking-tight text-neutral-500"
                >
                  Description *
                </label>
                <textarea
                  id="description"
                  rows={5}
                  required
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (e.target.value.trim()) setDescriptionError(false);
                  }}
                  placeholder="Describe the material, fit, features, or styling details..."
                  className={`flex w-full rounded-lg border bg-white px-3 py-2.5 text-sm shadow-xs transition-colors placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600 resize-y ${
                    descriptionError && !description.trim()
                      ? "border-red-500 bg-red-50/30"
                      : "border-neutral-200"
                  }`}
                />
                {descriptionError && !description.trim() && (
                  <p className="text-[11px] font-medium text-red-500">
                    Description is required.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-neutral-200/80 bg-white p-4 sm:p-6 shadow-xs space-y-5">
              <div className="border-b border-neutral-100 pb-3">
                <h2 className="text-sm sm:text-base font-semibold text-neutral-900">
                  Ratings &amp; Storefront Badges
                </h2>
                <p className="text-[11px] sm:text-xs text-neutral-400 mt-0.5">
                  Configure initial ratings and highlight labels.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 flex flex-col">
                  <label className="text-xs font-semibold tracking-tight text-neutral-500">
                    Initial Rating (1–5) *
                  </label>
                  <div className="flex items-center justify-between h-10 px-3 rounded-lg border border-neutral-200 bg-white">
                    <CRating4
                      value={parseFloat(rating) || 0}
                      onChange={(newRating) => setRating(newRating.toString())}
                    />
                    <span className="text-[11px] text-neutral-400 font-medium select-none">
                      {rating || "0"} / 5
                    </span>
                  </div>
                </div>

                <FormInput
                  id="reviewsCount"
                  label="Initial Reviews"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={reviewsCount}
                  onChange={(e) => setReviewsCount(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <Checkbox checked={isNew} onCheckedChange={setIsNew} />
                  <span className="text-xs sm:text-sm font-medium text-neutral-700">
                    Mark as New Arrival
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <Checkbox
                    checked={isPopular}
                    onCheckedChange={setIsPopular}
                  />
                  <span className="text-xs sm:text-sm font-medium text-neutral-700">
                    Mark as Popular Pick
                  </span>
                </label>
              </div>
            </section>
          </div>

          {/* Right Column: Video Lookbook, Live Preview & Publish */}
          <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
            <section className="rounded-2xl border border-neutral-200/80 bg-white p-4 sm:p-6 shadow-xs space-y-3">
              <div className="border-b border-neutral-100 pb-3">
                <h2 className="text-sm sm:text-base font-semibold text-neutral-900">
                  Media Upload
                </h2>
                <p className="text-[11px] sm:text-xs text-neutral-400 mt-0.5">
                  Automatically converted to compact WebM before saving.
                </p>
              </div>

              <VideoUploadInput
                value={video}
                onChange={(url) => {
                  setVideo(url);
                  if (url.trim()) setVideoError(false);
                }}
                isUploading={isUploadingVideo}
                setIsUploading={setIsUploadingVideo}
                hasError={videoError}
              />
            </section>

            {/* Live Storefront Card Preview */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Storefront Preview
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                    getCategoryMeta(category).badgeClass,
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      getCategoryMeta(category).dotClass,
                    )}
                  />
                  {getCategoryMeta(category).shortLabel}
                </span>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-2.5 flex items-center gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-900 flex items-center justify-center">
                  {video && getVideoThumbnailUrl(video) ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={getVideoThumbnailUrl(video)!}
                      alt={name || "Preview"}
                      className="h-full w-full object-cover opacity-90"
                    />
                  ) : (
                    <LuPlay className="h-5 w-5 text-white/60" />
                  )}
                  <div className="absolute top-1 left-1 flex gap-1">
                    {isNew && (
                      <span className="rounded bg-blue-600 px-1 py-0.5 text-[7px] font-bold text-white leading-none">
                        NEW
                      </span>
                    )}
                    {isPopular && (
                      <span className="rounded bg-amber-500 px-1 py-0.5 text-[7px] font-bold text-white leading-none">
                        HOT
                      </span>
                    )}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {name.trim() || "Product Name"}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-500">
                    <LuStar className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-slate-700">
                      {(parseFloat(rating) || 0).toFixed(1)}
                    </span>
                    <span>({parseInt(reviewsCount || "0", 10) || 0})</span>
                  </div>
                  <p className="text-sm font-extrabold text-blue-700 mt-1">
                    ₹
                    {(parseFloat(price) || 0).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-neutral-200/80 bg-white p-4 sm:p-5 shadow-xs flex flex-col gap-2.5">
              <Button
                type="submit"
                disabled={isUploadingVideo || isSubmitting}
                className="w-full h-10 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-50"
              >
                <LuCheck className="w-4 h-4 mr-1.5" />
                {isUploadingVideo
                  ? "Optimizing Video..."
                  : isSubmitting
                    ? isEdit
                      ? "Saving Changes..."
                      : "Creating Product..."
                    : isEdit
                      ? "Save Changes"
                      : "Create Product"}
              </Button>

              <Link
                href="/dashboard"
                className="w-full inline-flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 h-9 px-4 transition-colors"
              >
                Cancel
              </Link>
            </section>
          </div>
        </form>
      </main>
    </div>
  );
}
