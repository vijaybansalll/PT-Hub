"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuPlus,
  LuPencil,
  LuTrash2,
  LuLogOut,
  LuSearch,
  LuStar,
  LuSparkles,
  LuTrendingUp,
  LuLayers,
  LuUser,
  LuDownload,
  LuUpload,
  LuX,
  LuEye,
  LuIndianRupee,
  LuSquareCheck,
  LuTriangleAlert,
  LuArrowUpDown,
  LuChevronLeft,
  LuChevronRight,
  LuExternalLink,
} from "react-icons/lu";
import { toast } from "sonner";
import { Product } from "@/app/data";
import { invalidateClientProductsCache } from "@/app/utils/products";
import { invalidateClientSessionCache } from "@/app/utils/clientAuth";
import { getVideoThumbnailUrl } from "@/app/utils/videoUrl";
import { downloadProductsCsv, parseProductsCsv } from "@/app/utils/csv";
import {
  PRICE_PRESETS,
  RATING_OPTIONS,
  SORT_LABELS,
  ProductSortKey,
} from "@/app/utils/productFilters";
import { cn } from "@/app/utils/cn";
import Logo from "@/components/Logo";
import StatCard from "@/components/StatCard";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const ProductModal = dynamic(() => import("@/components/ProductModal"), {
  ssr: false,
});

type StatusFilter = "all" | "new" | "popular" | "regular" | "unrated";

const ADMIN_PAGE_SIZES = [10, 20, 50, 0]; // 0 = All

export default function DashboardPage() {
  const router = useRouter();

  // Auth state
  const [adminUser, setAdminUser] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & multi-facet Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [pricePresetId, setPricePresetId] = useState("any");
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<ProductSortKey>("newest");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Selection / Bulk Actions state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkBusy, setIsBulkBusy] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);

  // Modals state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [isImportingCsv, setIsImportingCsv] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);

  // Verify authentication on mount
  useEffect(() => {
    async function verifyAuth() {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated && data.user) {
          setAdminUser(data.user);
          setCheckingSession(false);
          fetchProducts();
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.error("Auth check failed", err);
        router.push("/login");
      }
    }
    verifyAuth();
  }, [router]);

  // Fetch all products
  async function fetchProducts(silent = false) {
    if (!silent) {
      setIsLoading(true);
    }
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      } else {
        toast.error("Failed to load products database.");
      }
    } catch (err) {
      toast.error("Error loading products.");
      console.error(err);
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }

  // Open Delete Confirmation
  const handleOpenDeleteModal = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  // Delete single product
  const handleDeleteConfirm = async () => {
    if (!productToDelete || isDeleting) return;

    const targetId = productToDelete.id;
    setIsDeleting(true);
    const toastId = toast.loading("Deleting product...");
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(targetId)}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok) {
        invalidateClientProductsCache();
        setProducts((prev) => prev.filter((p) => p.id !== targetId));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(targetId);
          return next;
        });
        setIsDeleteModalOpen(false);
        setProductToDelete(null);

        if (data.cloudinaryStatus === "ok") {
          toast.success("Product and Cloudinary video deleted!", {
            id: toastId,
          });
        } else if (data.cloudinaryStatus === "error") {
          toast.warning(
            "Product deleted, but Cloudinary video could not be removed.",
            {
              id: toastId,
              description: data.cloudinaryError || undefined,
              duration: 6000,
            },
          );
        } else {
          toast.success("Product deleted successfully!", { id: toastId });
        }

        router.refresh();
        await fetchProducts(true);
      } else {
        toast.error(data.error || "Deletion failed.", { id: toastId });
      }
    } catch (err) {
      toast.error("Connection failed.", { id: toastId });
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  // Bulk update selected products
  const runBulkUpdate = async (
    updates: Partial<Pick<Product, "category" | "isNew" | "isPopular">>,
    successLabel: string,
  ) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0 || isBulkBusy) return;

    setIsBulkBusy(true);
    const toastId = toast.loading(`Updating ${ids.length} products...`);
    try {
      const res = await fetch("/api/products/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, updates }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Bulk update failed.", { id: toastId });
        return;
      }

      invalidateClientProductsCache();
      setProducts((prev) =>
        prev.map((p) => (selectedIds.has(p.id) ? { ...p, ...updates } : p)),
      );
      toast.success(`${successLabel} (${ids.length} items)`, { id: toastId });
      router.refresh();
      await fetchProducts(true);
    } catch (err) {
      console.error("Bulk update failed:", err);
      toast.error("Connection failed.", { id: toastId });
    } finally {
      setIsBulkBusy(false);
    }
  };

  // Bulk delete selected products + unused Cloudinary videos
  const runBulkDeleteConfirm = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0 || isBulkBusy) return;

    setIsBulkBusy(true);
    const toastId = toast.loading(`Deleting ${ids.length} products...`);
    try {
      const res = await fetch("/api/products/bulk", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Bulk delete failed.", { id: toastId });
        return;
      }

      invalidateClientProductsCache();
      setProducts((prev) => prev.filter((p) => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
      setIsBulkDeleteModalOpen(false);

      const deletedMsg = `Deleted ${data.deletedCount ?? ids.length} products`;
      if (data.cloudinaryFailedCount > 0) {
        toast.warning(
          `${deletedMsg}. ${data.cloudinaryFailedCount} Cloudinary video(s) could not be removed.`,
          { id: toastId, duration: 6000 },
        );
      } else if (data.cloudinaryDeletedCount > 0) {
        toast.success(
          `${deletedMsg} and ${data.cloudinaryDeletedCount} Cloudinary video(s)!`,
          { id: toastId },
        );
      } else {
        toast.success(deletedMsg, { id: toastId });
      }

      router.refresh();
      await fetchProducts(true);
    } catch (err) {
      console.error("Bulk delete failed:", err);
      toast.error("Connection failed.", { id: toastId });
    } finally {
      setIsBulkBusy(false);
    }
  };

  // Export CSV (all, filtered, or selected)
  const handleExportCsv = (items: Product[], label = "products") => {
    if (items.length === 0) {
      toast.error("No products available to export.");
      return;
    }
    try {
      downloadProductsCsv(items);
      toast.success(`Exported ${items.length} ${label} to CSV.`);
    } catch (err) {
      console.error("CSV export failed:", err);
      toast.error("Failed to export CSV file.");
    }
  };

  // Import products from uploaded CSV file
  const handleImportCsvChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
      toast.error("Please select a valid .csv file.");
      return;
    }

    setIsImportingCsv(true);
    const toastId = toast.loading("Reading and validating CSV...");

    try {
      const text = await file.text();
      const { rows, errors } = parseProductsCsv(text);

      if (rows.length === 0) {
        toast.error(errors[0] || "No valid products found in CSV file.", {
          id: toastId,
          duration: 6000,
        });
        return;
      }

      toast.loading(`Importing ${rows.length} products...`, { id: toastId });

      const res = await fetch("/api/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: rows }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "CSV import failed.", {
          id: toastId,
          duration: 6000,
        });
        return;
      }

      invalidateClientProductsCache();
      await fetchProducts(true);
      router.refresh();

      const summary = `Imported ${data.total} products (${data.createdCount} added, ${data.updatedCount} updated)`;
      if (errors.length > 0) {
        toast.warning(`${summary}. Skipped ${errors.length} invalid issue(s).`, {
          id: toastId,
          duration: 7000,
          description: errors.slice(0, 2).join(" "),
        });
      } else {
        toast.success(summary, { id: toastId });
      }
    } catch (err) {
      console.error("CSV import error:", err);
      toast.error("Failed to import CSV file.", { id: toastId });
    } finally {
      setIsImportingCsv(false);
    }
  };

  // Logout admin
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

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setStatusFilter("all");
    setPricePresetId("any");
    setMinRating(0);
    setSortBy("newest");
    setCurrentPage(1);
  };

  // Compute live catalog stats
  const stats = useMemo(() => {
    const total = products.length;
    const newItems = products.filter((p) => p.isNew).length;
    const popularItems = products.filter((p) => p.isPopular).length;
    const regularItems = products.filter((p) => !p.isNew && !p.isPopular).length;
    const unratedItems = products.filter(
      (p) => (p.rating || 0) === 0 || (p.reviewsCount || 0) === 0,
    ).length;
    const avgPrice =
      total > 0
        ? products.reduce((sum, p) => sum + p.price, 0) / total
        : 0;

    return {
      total,
      newItems,
      popularItems,
      regularItems,
      unratedItems,
      avgPrice,
    };
  }, [products]);

  const activePricePreset =
    PRICE_PRESETS.find((preset) => preset.id === pricePresetId) ||
    PRICE_PRESETS[0];

  // Filter & Sort products
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (query) {
        const match =
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.id.toLowerCase().includes(query);
        if (!match) return false;
      }

      if (selectedCategory !== "All" && p.category !== selectedCategory) {
        return false;
      }

      if (statusFilter === "new" && !p.isNew) return false;
      if (statusFilter === "popular" && !p.isPopular) return false;
      if (statusFilter === "regular" && (p.isNew || p.isPopular)) return false;
      if (
        statusFilter === "unrated" &&
        (p.rating || 0) > 0 &&
        (p.reviewsCount || 0) > 0
      ) {
        return false;
      }

      if (activePricePreset.min > 0 && p.price < activePricePreset.min) {
        return false;
      }
      if (
        activePricePreset.max !== null &&
        p.price > activePricePreset.max
      ) {
        return false;
      }

      if (minRating > 0 && p.rating < minRating) return false;

      return true;
    });

    return filtered.toSorted((a, b) => {
      switch (sortBy) {
        case "newest": {
          const ta = new Date(a.updatedAt || a.createdAt || 0).getTime();
          const tb = new Date(b.updatedAt || b.createdAt || 0).getTime();
          if (tb !== ta) return tb - ta;
          return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
        }
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
        case "reviews":
          return b.reviewsCount - a.reviewsCount || b.rating - a.rating;
        case "name-asc":
          return a.name.localeCompare(b.name);
        default:
          return (
            Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)) ||
            Number(Boolean(b.isNew)) - Number(Boolean(a.isNew))
          );
      }
    });
  }, [
    products,
    searchQuery,
    selectedCategory,
    statusFilter,
    activePricePreset,
    minRating,
    sortBy,
  ]);

  // Pagination slice
  const effectivePageSize =
    pageSize === 0 ? Math.max(1, filteredProducts.length) : pageSize;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / effectivePageSize),
  );
  const safePage = Math.min(currentPage, totalPages);

  const visibleProducts = useMemo(() => {
    if (pageSize === 0) return filteredProducts;
    const start = (safePage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, safePage, pageSize]);

  // Selection helpers
  const allFilteredSelected =
    filteredProducts.length > 0 &&
    filteredProducts.every((p) => selectedIds.has(p.id));

  const selectedProducts = useMemo(
    () => products.filter((p) => selectedIds.has(p.id)),
    [products, selectedIds],
  );

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllFiltered = () => {
    if (allFilteredSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filteredProducts.forEach((p) => next.delete(p.id));
        return next;
      });
      return;
    }
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredProducts.forEach((p) => next.add(p.id));
      return next;
    });
  };

  const activeFiltersCount = [
    searchQuery.trim().length > 0,
    selectedCategory !== "All",
    statusFilter !== "all",
    pricePresetId !== "any",
    minRating > 0,
  ].filter(Boolean).length;

  const activeChips: { id: string; label: string; onRemove: () => void }[] = [];
  if (searchQuery.trim()) {
    activeChips.push({
      id: "search",
      label: `"${searchQuery.trim()}"`,
      onRemove: () => {
        setSearchQuery("");
        setCurrentPage(1);
      },
    });
  }
  if (selectedCategory !== "All") {
    activeChips.push({
      id: "category",
      label: `Category: ${selectedCategory}`,
      onRemove: () => {
        setSelectedCategory("All");
        setCurrentPage(1);
      },
    });
  }
  if (statusFilter !== "all") {
    const labelMap: Record<StatusFilter, string> = {
      all: "All",
      new: "New Arrivals",
      popular: "Bestsellers",
      regular: "Regular",
      unrated: "Needs Rating",
    };
    activeChips.push({
      id: "status",
      label: `Status: ${labelMap[statusFilter]}`,
      onRemove: () => {
        setStatusFilter("all");
        setCurrentPage(1);
      },
    });
  }
  if (pricePresetId !== "any") {
    activeChips.push({
      id: "price",
      label: activePricePreset.label,
      onRemove: () => {
        setPricePresetId("any");
        setCurrentPage(1);
      },
    });
  }
  if (minRating > 0) {
    activeChips.push({
      id: "rating",
      label: `${minRating}★ & up`,
      onRemove: () => {
        setMinRating(0);
        setCurrentPage(1);
      },
    });
  }

  // Render spinner while checking authentication
  if (checkingSession) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-neutral-500 text-sm font-medium tracking-tight">
            Loading Portal...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900 font-sans antialiased md:pb-12 selection:bg-blue-600 selection:text-white">
      {/* Main Navigation Header */}
      <header className="border-b border-neutral-200 bg-white/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-13 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-5">
            <Logo className="scale-95 sm:scale-90" />
            <Link
              href="/products"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold text-neutral-600 hover:text-blue-600 hover:border-blue-200 transition-colors"
            >
              <span>View Storefront</span>
              <LuExternalLink className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100/80 text-neutral-700 border border-neutral-200/50">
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

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-6">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div className="space-y-0.5 sm:space-y-1">
            <h2 className="text-lg sm:text-2xl md:text-3xl font-semibold md:font-bold tracking-tight text-neutral-900">
              Products Database
            </h2>
            <p className="text-[11px] sm:text-xs md:text-sm text-neutral-500">
              Search, filter, bulk-edit, and manage your catalog inventory and
              Cloudinary videos.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportCsvChange}
              className="hidden"
              aria-label="Import products CSV file"
            />
            <Button
              type="button"
              variant="outline"
              disabled={isImportingCsv}
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 h-8.5 sm:h-9 px-3 sm:px-3.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <LuUpload className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" />
              <span>{isImportingCsv ? "Importing..." : "Import CSV"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={products.length === 0 || isLoading}
              onClick={() =>
                handleExportCsv(
                  activeFiltersCount > 0 ? filteredProducts : products,
                  activeFiltersCount > 0 ? "filtered products" : "products",
                )
              }
              className="inline-flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 h-8.5 sm:h-9 px-3 sm:px-3.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <LuDownload className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" />
              <span>
                {activeFiltersCount > 0
                  ? `Export Filtered (${filteredProducts.length})`
                  : "Export CSV"}
              </span>
            </Button>
            <Link
              href="/dashboard/add"
              className="inline-flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold bg-blue-600 text-white shadow-sm hover:bg-blue-500 h-8.5 sm:h-9 px-3.5 sm:px-4 py-2 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <LuPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
              <span>Add New Product</span>
            </Link>
          </div>
        </div>

        {/* Interactive Statistical Cards Panel */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
              setCurrentPage(1);
            }}
            className={cn(
              "text-left rounded-xl transition-all cursor-pointer",
              statusFilter === "all" && "ring-2 ring-blue-500/40",
            )}
          >
            <StatCard
              title="Total Items"
              value={stats.total}
              subtitle="Click to view all"
              icon={<LuLayers className="size-6" />}
              iconColor="text-blue-600"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter((prev) => (prev === "new" ? "all" : "new"));
              setCurrentPage(1);
            }}
            className={cn(
              "text-left rounded-xl transition-all cursor-pointer",
              statusFilter === "new" && "ring-2 ring-emerald-500/50",
            )}
          >
            <StatCard
              title="New Arrivals"
              value={stats.newItems}
              subtitle="Filter flagged New"
              icon={<LuSparkles className="size-6" />}
              iconColor="text-emerald-600"
              subtitleColor="text-emerald-600 font-semibold"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusFilter((prev) =>
                prev === "popular" ? "all" : "popular",
              );
              setCurrentPage(1);
            }}
            className={cn(
              "text-left rounded-xl transition-all cursor-pointer",
              statusFilter === "popular" && "ring-2 ring-amber-500/50",
            )}
          >
            <StatCard
              title="Popular Picks"
              value={stats.popularItems}
              subtitle="Filter Bestsellers"
              icon={<LuTrendingUp className="size-6" />}
              iconColor="text-amber-600"
              subtitleColor="text-amber-600 font-semibold"
            />
          </button>

          <StatCard
            title="Avg. Price"
            value={`₹${Math.round(stats.avgPrice).toLocaleString("en-IN")}`}
            subtitle="Across active catalog"
            icon={<LuIndianRupee className="size-6" />}
            iconColor="text-indigo-600"
          />
        </div>

        {/* Data Health Callout (Unrated Products Review) */}
        {!isLoading && stats.unratedItems > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
            <div className="flex items-center gap-2">
              <LuTriangleAlert className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>{stats.unratedItems}</strong> product
                {stats.unratedItems === 1 ? " has" : "s have"} no rating or
                reviews yet.
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setStatusFilter((prev) =>
                  prev === "unrated" ? "all" : "unrated",
                );
                setCurrentPage(1);
              }}
              className="h-7 rounded-lg border-amber-300 bg-white px-2.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              {statusFilter === "unrated" ? "Show All" : "Review Unrated"}
            </Button>
          </div>
        )}

        {/* Rich Search, Status Pills & Multi-Facet Filter Bar */}
        <div className="rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 space-y-3 shadow-2xs">
          {/* Top Row: Search + Status Pills */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="relative w-full lg:max-w-md">
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, description, category, or ID..."
                aria-label="Search admin products"
                className="w-full h-9 pl-9 pr-8 rounded-lg border border-neutral-200 bg-neutral-50 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  <LuX className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status Filter Pills */}
            <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-100/70 p-1 overflow-x-auto scrollbar-none">
              {(
                [
                  { id: "all", label: "All", count: stats.total },
                  { id: "new", label: "New", count: stats.newItems },
                  {
                    id: "popular",
                    label: "Bestsellers",
                    count: stats.popularItems,
                  },
                  { id: "regular", label: "Regular", count: stats.regularItems },
                  ...(stats.unratedItems > 0
                    ? [
                        {
                          id: "unrated" as const,
                          label: "Unrated",
                          count: stats.unratedItems,
                        },
                      ]
                    : []),
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab.id);
                      setCurrentPage(1);
                    }}
                    className={cn(
                      "shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5",
                      active
                        ? "bg-white text-blue-700 shadow-xs"
                        : "text-neutral-600 hover:text-neutral-900",
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                        active
                          ? "bg-blue-100 text-blue-700"
                          : "bg-neutral-200/80 text-neutral-500",
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Second Row: Category, Price, Rating, Sort */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by category"
              className="h-8.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-semibold text-neutral-700 focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Dresses">Dresses</option>
              <option value="Jewellery">Jewellery</option>
              <option value="Utilities">Utilities</option>
            </select>

            <select
              value={pricePresetId}
              onChange={(e) => {
                setPricePresetId(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by price range"
              className="h-8.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-semibold text-neutral-700 focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              {PRICE_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>

            <select
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Filter by minimum rating"
              className="h-8.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-semibold text-neutral-700 focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              {RATING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 ml-auto">
              <LuArrowUpDown className="w-3.5 h-3.5 text-neutral-400 hidden sm:block" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as ProductSortKey);
                  setCurrentPage(1);
                }}
                aria-label="Sort products"
                className="h-8.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-semibold text-neutral-700 focus:border-blue-500 focus:outline-none cursor-pointer"
              >
                {(
                  Object.entries(SORT_LABELS) as [ProductSortKey, string][]
                ).map(([key, label]) => (
                  <option key={key} value={key}>
                    Sort: {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Chips + Live Count */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-neutral-500">
            <div className="flex flex-wrap items-center gap-1.5">
              <span>
                Showing{" "}
                <strong className="text-neutral-900 font-bold">
                  {filteredProducts.length}
                </strong>{" "}
                of {products.length} items
              </span>
              {activeChips.map((chip) => (
                <span
                  key={chip.id}
                  className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 pl-2 pr-1 py-0.5 text-[10px] font-semibold text-blue-700"
                >
                  {chip.label}
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove ${chip.label}`}
                    className="flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-blue-200/70 cursor-pointer"
                  >
                    <LuX className="w-2.5 h-2.5" />
                  </button>
                </span>
              ))}
            </div>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Clear filters ({activeFiltersCount})
              </button>
            )}
          </div>
        </div>

        {/* Contextual Bulk Actions Bar (Revealed when rows are selected) */}
        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-300 bg-blue-50/70 px-3.5 py-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold text-blue-950 cursor-pointer">
              <input
                type="checkbox"
                checked={allFilteredSelected}
                onChange={toggleSelectAllFiltered}
                className="h-4 w-4 accent-blue-600 cursor-pointer"
              />
              <LuSquareCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>{selectedIds.size} selected</span>
            </label>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBulkBusy}
                onClick={() => runBulkUpdate({ isNew: true }, "Marked as New")}
                className="h-7 px-2.5 text-[11px] bg-white cursor-pointer"
              >
                Mark New
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBulkBusy}
                onClick={() =>
                  runBulkUpdate({ isNew: false }, "Removed New badge")
                }
                className="h-7 px-2.5 text-[11px] bg-white cursor-pointer"
              >
                Unmark New
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBulkBusy}
                onClick={() =>
                  runBulkUpdate({ isPopular: true }, "Marked as Bestseller")
                }
                className="h-7 px-2.5 text-[11px] bg-white cursor-pointer"
              >
                Mark Popular
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBulkBusy}
                onClick={() =>
                  runBulkUpdate(
                    { isPopular: false },
                    "Removed Bestseller badge",
                  )
                }
                className="h-7 px-2.5 text-[11px] bg-white cursor-pointer"
              >
                Unmark Popular
              </Button>

              <select
                defaultValue=""
                disabled={isBulkBusy}
                aria-label="Move selected products to category"
                onChange={(e) => {
                  const cat = e.target.value as Product["category"] | "";
                  e.target.value = "";
                  if (!cat) return;
                  runBulkUpdate({ category: cat }, `Moved to ${cat}`);
                }}
                className="h-7 rounded-md border border-neutral-200 bg-white px-2 text-[11px] font-medium text-neutral-700 cursor-pointer"
              >
                <option value="" disabled>
                  Move category...
                </option>
                <option value="Dresses">Dresses</option>
                <option value="Jewellery">Jewellery</option>
                <option value="Utilities">Utilities</option>
              </select>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBulkBusy}
                onClick={() =>
                  handleExportCsv(selectedProducts, "selected products")
                }
                className="h-7 px-2.5 text-[11px] bg-white cursor-pointer"
              >
                <LuDownload className="w-3 h-3 mr-1" />
                Export
              </Button>

              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={isBulkBusy}
                onClick={() => setIsBulkDeleteModalOpen(true)}
                className="h-7 px-2.5 text-[11px] cursor-pointer"
              >
                <LuTrash2 className="w-3 h-3 mr-1" />
                Delete ({selectedIds.size})
              </Button>
            </div>
          </div>
        )}

        {/* Database List Table */}
        <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="p-6 space-y-4">
              <Skeleton className="h-8 w-full bg-neutral-200/80" />
              <Skeleton className="h-8 w-full bg-neutral-200/80" />
              <Skeleton className="h-8 w-full bg-neutral-200/80" />
              <Skeleton className="h-8 w-full bg-neutral-200/80" />
              <Skeleton className="h-8 w-full bg-neutral-200/80" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-12 md:py-16 text-center px-4">
              <div className="text-neutral-500 text-sm mb-2 font-medium">
                No matching products found.
              </div>
              <Button
                variant="link"
                size="sm"
                onClick={clearAllFilters}
                className="text-xs text-blue-600 font-semibold cursor-pointer"
              >
                Clear all filters
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-hidden bg-white">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-neutral-200/60 hover:bg-transparent bg-neutral-50/60 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                      <TableHead className="h-10 w-10 px-4 align-middle">
                        <input
                          type="checkbox"
                          checked={allFilteredSelected}
                          onChange={toggleSelectAllFiltered}
                          aria-label="Select all filtered products"
                          className="h-4 w-4 accent-blue-600 cursor-pointer"
                        />
                      </TableHead>
                      <TableHead className="h-10 px-4 align-middle text-left font-semibold text-neutral-500">
                        Product
                      </TableHead>
                      <TableHead className="h-10 px-4 align-middle text-left font-semibold text-neutral-500 hidden md:table-cell">
                        Category
                      </TableHead>
                      <TableHead className="h-10 px-4 align-middle text-right font-semibold text-neutral-500">
                        Price
                      </TableHead>
                      <TableHead className="h-10 px-4 align-middle text-left font-semibold text-neutral-500 hidden lg:table-cell">
                        Rating
                      </TableHead>
                      <TableHead className="h-10 px-4 align-middle text-left font-semibold text-neutral-500 hidden xl:table-cell">
                        Status
                      </TableHead>
                      <TableHead className="h-10 px-4 align-middle text-center font-semibold text-neutral-500">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-neutral-100 text-neutral-600">
                    {visibleProducts.map((product) => (
                      <TableRow
                        key={product.id}
                        className={cn(
                          "border-b border-neutral-100/70 transition-colors hover:bg-neutral-50/50",
                          selectedIds.has(product.id) && "bg-blue-50/40",
                        )}
                      >
                        <TableCell className="px-4 py-3 align-middle">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(product.id)}
                            onChange={() => toggleSelection(product.id)}
                            aria-label={`Select ${product.name}`}
                            className="h-4 w-4 accent-blue-600 cursor-pointer"
                          />
                        </TableCell>
                        <TableCell className="px-4 py-3 align-middle whitespace-normal">
                          <div className="flex items-center gap-3">
                            {/* Video Thumbnail */}
                            <button
                              type="button"
                              onClick={() => setPreviewProduct(product)}
                              title="Preview video"
                              className="relative w-12 h-12 shrink-0 overflow-hidden rounded bg-neutral-950 border border-neutral-200/20 flex items-center justify-center cursor-pointer group"
                            >
                              {getVideoThumbnailUrl(product.video) ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={getVideoThumbnailUrl(product.video)!}
                                  alt={product.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover opacity-90 group-hover:scale-105 transition-transform"
                                />
                              ) : (
                                <video
                                  src={`${product.video}#t=0.1`}
                                  preload="none"
                                  playsInline
                                  muted
                                  className="h-full w-full object-cover opacity-90"
                                />
                              )}
                              <div className="absolute inset-0 bg-black/15 flex items-center justify-center">
                                <div className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/95 shadow-sm">
                                  <svg
                                    className="w-1.5 h-1.5 text-neutral-800 fill-neutral-800 translate-x-[0.25px]"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                </div>
                              </div>
                            </button>

                            <div className="min-w-0">
                              <div className="font-semibold text-neutral-900 leading-normal truncate">
                                {product.name}
                              </div>
                              <div className="text-[11px] text-neutral-400 mt-0.5 max-w-md truncate">
                                {product.description ||
                                  "No description provided."}
                              </div>
                              <div className="text-[10px] font-mono text-neutral-400 mt-0.5">
                                ID: {product.id}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 align-middle hidden md:table-cell">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-neutral-100 border border-neutral-200/50 text-neutral-600 h-auto">
                            {product.category}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-3 align-middle text-right font-bold text-neutral-900">
                          ₹
                          {product.price.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="px-4 py-3 align-middle hidden lg:table-cell">
                          <div className="flex items-center gap-1">
                            <LuStar className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            <span className="font-semibold text-neutral-800 text-xs">
                              {product.rating.toFixed(1)}
                            </span>
                            <span className="text-[10px] text-neutral-400 font-normal">
                              ({product.reviewsCount})
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 align-middle hidden xl:table-cell">
                          <div className="flex gap-1.5">
                            {product.isNew && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-blue-50/70 border border-blue-100/40 text-blue-600 h-auto">
                                New
                              </span>
                            )}
                            {product.isPopular && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-amber-50/70 border border-amber-100/40 text-amber-700 h-auto">
                                Popular
                              </span>
                            )}
                            {!product.isNew && !product.isPopular && (
                              <span className="text-xs text-neutral-300 font-bold">
                                —
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 align-middle">
                          <div className="flex items-center justify-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setPreviewProduct(product)}
                              title="Preview Video"
                              aria-label={`Preview ${product.name}`}
                              className="text-neutral-500 hover:text-blue-600 hover:bg-blue-50/50 cursor-pointer h-8 w-8 p-0 rounded border-neutral-200"
                            >
                              <LuEye className="w-3.5 h-3.5" />
                            </Button>
                            <Link
                              href={`/dashboard/edit/${encodeURIComponent(product.id)}`}
                              title="Edit Product"
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex items-center justify-center border border-neutral-200 bg-white text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 cursor-pointer h-8 w-8 p-0 rounded transition-colors"
                            >
                              <LuPencil className="w-3.5 h-3.5" />
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDeleteModal(product)}
                              title="Delete Product"
                              aria-label={`Delete ${product.name}`}
                              className="text-neutral-500 hover:text-red-600 hover:bg-red-50/50 cursor-pointer h-8 w-8 p-0 rounded border-neutral-200"
                            >
                              <LuTrash2 className="w-3.5 h-3.5 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card List View */}
              <div className="sm:hidden flex flex-col gap-2 p-2 bg-neutral-50/50">
                <label className="flex items-center gap-2 px-2 py-1 text-[11px] font-semibold text-neutral-500">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAllFiltered}
                    className="h-4 w-4 accent-blue-600"
                  />
                  <span>Select all filtered ({filteredProducts.length})</span>
                </label>

                {visibleProducts.map((product) => (
                  <div
                    key={product.id}
                    className={cn(
                      "rounded-lg border bg-white p-2.5 shadow-[0_1px_2px_0_rgba(0,0,0,0.02)] flex flex-col gap-2",
                      selectedIds.has(product.id)
                        ? "border-blue-300 bg-blue-50/30"
                        : "border-neutral-200/60",
                    )}
                  >
                    <div className="flex gap-2.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(product.id)}
                        onChange={() => toggleSelection(product.id)}
                        aria-label={`Select ${product.name}`}
                        className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => setPreviewProduct(product)}
                        className="relative w-14 h-14 shrink-0 overflow-hidden rounded bg-neutral-950 border border-neutral-200/20 flex items-center justify-center"
                      >
                        {getVideoThumbnailUrl(product.video) ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={getVideoThumbnailUrl(product.video)!}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover opacity-90"
                          />
                        ) : (
                          <video
                            src={`${product.video}#t=0.1`}
                            preload="none"
                            playsInline
                            muted
                            className="h-full w-full object-cover opacity-90"
                          />
                        )}
                      </button>

                      <div className="flex-grow min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-start justify-between gap-1.5">
                            <h4 className="font-semibold text-neutral-900 text-xs leading-tight truncate">
                              {product.name}
                            </h4>
                            <span className="text-xs font-bold text-neutral-950 shrink-0">
                              ₹{product.price.toFixed(0)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 mt-1 flex-wrap">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 text-[9px] font-medium border border-neutral-200/40">
                              {product.category}
                            </span>
                            {product.isNew && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-50/70 text-blue-600 text-[9px] font-medium border border-blue-100/40">
                                New
                              </span>
                            )}
                            {product.isPopular && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50/70 text-amber-700 text-[9px] font-medium border border-amber-100/40">
                                Bestseller
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] text-neutral-500 mt-1">
                          <LuStar className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                          <span className="font-semibold text-neutral-700">
                            {product.rating.toFixed(1)}
                          </span>
                          <span>•</span>
                          <span>{product.reviewsCount} reviews</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-neutral-100/70">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewProduct(product)}
                        className="flex-1 rounded h-7.5 text-[11px] font-medium text-blue-600 bg-white border-neutral-200 cursor-pointer shadow-none"
                      >
                        <LuEye className="w-3 h-3 mr-1" />
                        Preview
                      </Button>
                      <Link
                        href={`/dashboard/edit/${encodeURIComponent(product.id)}`}
                        className="flex-1 inline-flex items-center justify-center rounded h-7.5 text-[11px] font-medium text-neutral-600 hover:text-neutral-900 bg-white hover:bg-neutral-50 border border-neutral-200 cursor-pointer transition-colors"
                      >
                        <LuPencil className="w-3 h-3 mr-1 text-neutral-500" />
                        <span>Edit</span>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDeleteModal(product)}
                        className="flex-1 rounded h-7.5 text-[11px] font-medium text-red-600 hover:bg-red-50/40 bg-red-50/10 border-red-100 cursor-pointer shadow-none"
                      >
                        <LuTrash2 className="w-3 h-3 mr-1 text-red-500" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Admin Pagination Footer */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-neutral-200/80 bg-neutral-50/60 px-4 py-3 text-xs text-neutral-600">
                <div className="flex items-center gap-2">
                  <span>Rows per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    aria-label="Rows per page"
                    className="h-7 rounded border border-neutral-200 bg-white px-2 text-xs font-semibold text-neutral-700 cursor-pointer"
                  >
                    {ADMIN_PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size === 0 ? "All" : size}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="font-medium">
                  Showing{" "}
                  {pageSize === 0 ? 1 : (safePage - 1) * pageSize + 1} –{" "}
                  {pageSize === 0
                    ? filteredProducts.length
                    : Math.min(safePage * pageSize, filteredProducts.length)}{" "}
                  of {filteredProducts.length}
                </span>

                {totalPages > 1 && pageSize !== 0 && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="h-7 px-2 text-xs bg-white cursor-pointer"
                    >
                      <LuChevronLeft className="w-3.5 h-3.5" />
                    </Button>
                    <span className="px-2 font-semibold text-neutral-800">
                      {safePage} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="h-7 px-2 text-xs bg-white cursor-pointer"
                    >
                      <LuChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Quick Video Preview Modal */}
      {previewProduct && (
        <ProductModal
          product={previewProduct}
          onClose={() => setPreviewProduct(null)}
          isFavorite={false}
          onToggleFavorite={() => {}}
          primaryActionLabel="Edit This Product"
          onBuyNow={() => {
            router.push(
              `/dashboard/edit/${encodeURIComponent(previewProduct.id)}`,
            );
          }}
        />
      )}

      {/* Single Delete Confirmation Modal */}
      <Dialog
        open={isDeleteModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsDeleteModalOpen(false);
            setProductToDelete(null);
          }
        }}
      >
        <DialogContent
          className="max-w-sm bg-white border border-neutral-200 p-4 sm:p-5 shadow-lg text-neutral-950 w-[calc(100%-2rem)]"
          showCloseButton={false}
        >
          <DialogHeader className="mb-2.5 flex gap-2">
            <DialogTitle className="font-semibold text-base text-neutral-900 flex items-center gap-2">
              <LuTrash2 className="text-red-600 w-4.5 h-4.5" />
              <span>Delete Catalog Entry?</span>
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="text-neutral-500 text-xs leading-relaxed mb-6 font-medium">
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-neutral-800">
              &quot;{productToDelete?.name}&quot;
            </span>{" "}
            and its unused Cloudinary video? This action cannot be undone.
          </DialogDescription>

          <DialogFooter className="flex flex-col-reverse sm:flex-row justify-end gap-2 p-0 -mx-0 -mb-0 bg-transparent border-t-0">
            <button
              type="button"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setProductToDelete(null);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-md text-xs font-semibold border border-neutral-200 bg-white hover:bg-neutral-50 h-8 px-4 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDeleteConfirm}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-md text-xs font-semibold bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white h-8 px-4 transition-colors cursor-pointer shadow-sm"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Confirmation Modal */}
      <Dialog
        open={isBulkDeleteModalOpen}
        onOpenChange={(open) => {
          if (!open) setIsBulkDeleteModalOpen(false);
        }}
      >
        <DialogContent
          className="max-w-sm bg-white border border-neutral-200 p-4 sm:p-5 shadow-lg text-neutral-950 w-[calc(100%-2rem)]"
          showCloseButton={false}
        >
          <DialogHeader className="mb-2.5 flex gap-2">
            <DialogTitle className="font-semibold text-base text-neutral-900 flex items-center gap-2">
              <LuTrash2 className="text-red-600 w-4.5 h-4.5" />
              <span>Delete {selectedIds.size} Selected Products?</span>
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="text-neutral-500 text-xs leading-relaxed mb-6 font-medium">
            This will permanently remove {selectedIds.size} product
            {selectedIds.size === 1 ? "" : "s"} from the database and clean up
            any unused Cloudinary videos. This action cannot be undone.
          </DialogDescription>

          <DialogFooter className="flex flex-col-reverse sm:flex-row justify-end gap-2 p-0 -mx-0 -mb-0 bg-transparent border-t-0">
            <button
              type="button"
              onClick={() => setIsBulkDeleteModalOpen(false)}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-md text-xs font-semibold border border-neutral-200 bg-white hover:bg-neutral-50 h-8 px-4 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isBulkBusy}
              onClick={runBulkDeleteConfirm}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-md text-xs font-semibold bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white h-8 px-4 transition-colors cursor-pointer shadow-sm"
            >
              {isBulkBusy ? "Deleting..." : `Delete (${selectedIds.size})`}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
