"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { LuArrowLeft } from "react-icons/lu";
import AdminProductForm from "@/components/AdminProductForm";
import { Product } from "@/app/data";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params?.id ? decodeURIComponent(params.id) : "";

  const [adminUser, setAdminUser] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    async function loadPage() {
      try {
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        if (!sessionData.authenticated || !sessionData.user) {
          router.push("/login");
          return;
        }
        setAdminUser(sessionData.user);

        if (!productId) {
          setNotFoundError(true);
          setIsLoading(false);
          return;
        }

        const productRes = await fetch(
          `/api/products/${encodeURIComponent(productId)}`,
          { cache: "no-store" },
        );
        if (!productRes.ok) {
          setNotFoundError(true);
          setIsLoading(false);
          return;
        }

        const productData = (await productRes.json()) as Product;
        setProduct(productData);
      } catch (err) {
        console.error("Failed to load product for editing:", err);
        setNotFoundError(true);
      } finally {
        setIsLoading(false);
      }
    }

    loadPage();
  }, [productId, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-neutral-500 text-sm font-medium tracking-tight">
            Loading Product...
          </span>
        </div>
      </div>
    );
  }

  if (notFoundError || !product) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4 font-sans">
        <div className="max-w-sm w-full rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-xs">
          <h1 className="text-lg font-bold text-neutral-900">
            Product not found
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-neutral-500">
            This product may have been deleted or the link is invalid.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <LuArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AdminProductForm
      key={product.id}
      mode="edit"
      adminUser={adminUser}
      initialProduct={product}
    />
  );
}
