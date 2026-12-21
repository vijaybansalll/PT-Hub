"use client";

import { useState, useEffect, useMemo, useRef } from "react";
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
  LuVideo,
  LuLayers,
  LuUser,
  LuSlidersHorizontal,
  LuIndianRupee,
  LuDownload,
  LuUpload,
} from "react-icons/lu";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Product } from "@/app/data";
import { invalidateClientProductsCache } from "@/app/utils/products";
import { invalidateClientSessionCache } from "@/app/utils/clientAuth";
import { getVideoThumbnailUrl } from "@/app/utils/videoUrl";
import { downloadProductsCsv, parseProductsCsv } from "@/app/utils/csv";
import Logo from "@/components/Logo";
import StatCard from "@/components/StatCard";
import FormInput from "@/components/FormInput";
import VideoUploadInput from "@/components/input-12";
import RadioGroup07 from "@/components/radio-group-07";
import CRating4 from "@/components/c-rating-4";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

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

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const sortLabels: Record<string, string> = {
    default: "Featured",
    "price-asc": "Price: Low to High",
    "price-desc": "Price: High to Low",
    rating: "Rating",
    reviews: "Reviews Count",
  };

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Form inputs state
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<
    "Utilities" | "Jewellery" | "Dresses"
  >("Utilities");
  const [formPrice, setFormPrice] = useState("");
  const [formRating, setFormRating] = useState("");
  const [formReviewsCount, setFormReviewsCount] = useState("");
  const [formVideo, setFormVideo] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formIsNew, setFormIsNew] = useState(false);
  const [formIsPopular, setFormIsPopular] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isImportingCsv, setIsImportingCsv] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [descriptionError, setDescriptionError] = useState(false);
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
          // Fetch products once authenticated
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

  // Open modal for Adding a new product
  const handleOpenAddModal = () => {
    setCurrentProduct(null);
    setFormName("");
    setFormCategory("Utilities");
    setFormPrice("");
    setFormRating("4.5");
    setFormReviewsCount("15");
    setFormVideo("");
    setVideoError(false);
    setFormDescription("");
    setDescriptionError(false);
    setFormIsNew(true);
    setFormIsPopular(false);
    setIsFormModalOpen(true);
  };

  // Open modal for Editing a product
  const handleOpenEditModal = (product: Product) => {
    setCurrentProduct(product);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormPrice(product.price.toString());
    setFormRating(product.rating.toString());
    setFormReviewsCount(product.reviewsCount.toString());
    setFormVideo(product.video);
    setVideoError(false);
    setFormDescription(product.description);
    setDescriptionError(false);
    setFormIsNew(!!product.isNew);
    setFormIsPopular(!!product.isPopular);
    setIsFormModalOpen(true);
  };

  // Open Delete Confirmation
  const handleOpenDeleteModal = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  // Submit Add or Edit Form
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName || !formCategory || !formPrice) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!formVideo.trim()) {
      setVideoError(true);
      toast.error("Please upload a Product Video Lookbook.");
      return;
    }

    if (!formDescription.trim()) {
      setDescriptionError(true);
      toast.error("Please enter a product description.");
      return;
    }

    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("Price must be a valid positive number.");
      return;
    }

    const ratingNum = parseFloat(formRating || "1");
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      toast.error("Rating must be a number between 1 and 5.");
      return;
    }

    const reviewsNum = parseInt(formReviewsCount || "0", 10);
    if (isNaN(reviewsNum) || reviewsNum < 0) {
      toast.error("Reviews count must be a non-negative integer.");
      return;
    }

    const payload = {
      name: formName,
      category: formCategory,
      price: priceNum,
      rating: ratingNum,
      reviewsCount: reviewsNum,
      video: formVideo,
      description: formDescription,
      isNew: formIsNew,
      isPopular: formIsPopular,
    };

    const isEdit = !!currentProduct;
    const url = isEdit ? `/api/products/${currentProduct.id}` : "/api/products";
    const method = isEdit ? "PUT" : "POST";

    const toastId = toast.loading(
      isEdit ? "Updating product..." : "Creating product...",
    );

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
        setIsFormModalOpen(false);
        await fetchProducts(true);
        router.refresh();
      } else {
        toast.error(data.error || "Operation failed", { id: toastId });
      }
    } catch (err) {
      toast.error("Connection failed.", { id: toastId });
      console.error(err);
    }
  };

  // Delete product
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
        setIsDeleteModalOpen(false);
        setProductToDelete(null);
        toast.success("Product deleted successfully!", { id: toastId });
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

  // Export current catalog to CSV
  const handleExportCsv = () => {
    if (products.length === 0) {
      toast.error("No products available to export.");
      return;
    }
    try {
      downloadProductsCsv(products);
      toast.success(`Exported ${products.length} products to CSV.`);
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

  // Compute stats
  const stats = useMemo(() => {
    const total = products.length;
    const newItems = products.filter((p) => p.isNew).length;
    const popularItems = products.filter((p) => p.isPopular).length;
    const utilitiesCount = products.filter(
      (p) => p.category === "Utilities",
    ).length;
    const jewelleryCount = products.filter(
      (p) => p.category === "Jewellery",
    ).length;
    const dressesCount = products.filter(
      (p) => p.category === "Dresses",
    ).length;

    return {
      total,
      newItems,
      popularItems,
      utilitiesCount,
      jewelleryCount,
      dressesCount,
    };
  }, [products]);

  // Filter & Sort products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query),
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Sort products
    if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "reviews") {
      result.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    return result;
  }, [products, searchQuery, selectedCategory, sortBy]);

  // Reusable configuration arrays for mapping UI components
  const statCardsConfig = useMemo(
    () => [
      {
        id: "total",
        title: "Total Items",
        value: stats.total,
        subtitle: "Active products in catalog",
        icon: <LuLayers className="size-6" />,
        borderColor: "border-l-blue-500",
        iconBg: "bg-blue-50",
        iconColor: "text-blue-600",
      },
      {
        id: "new",
        title: "New Arrivals",
        value: stats.newItems,
        subtitle: "Flagged as New",
        icon: <LuSparkles className="size-6" />,
        borderColor: "border-l-emerald-500",
        iconBg: "bg-emerald-50",
        iconColor: "text-emerald-600",
        subtitleColor: "text-emerald-600 font-semibold",
      },
      {
        id: "popular",
        title: "Popular Picks",
        value: stats.popularItems,
        subtitle: "Flagged as Popular",
        icon: <LuTrendingUp className="size-6" />,
        borderColor: "border-l-amber-500",
        iconBg: "bg-amber-50",
        iconColor: "text-amber-600",
        subtitleColor: "text-amber-600 font-semibold",
      },
    ],
    [stats],
  );

  const formFields = [
    {
      id: "name",
      label: "Product Name *",
      type: "text",
      placeholder: "e.g. Premium Silk Scarf",
      value: formName,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormName(e.target.value),
      required: true,
      span: "",
    },
    {
      id: "price",
      label: "Price*",
      type: "number",
      step: "0.01",
      placeholder: "29.99",
      value: formPrice,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormPrice(e.target.value),
      required: true,
      icon: <LuIndianRupee className="w-3.5 h-3.5" />,
    },
    {
      id: "reviewsCount",
      label: "Initial Reviews",
      type: "number",
      min: "0",
      placeholder: "15",
      value: formReviewsCount,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormReviewsCount(e.target.value),
    },
    {
      id: "video",
      label: "Video Resource URL",
      type: "text",
      placeholder: "e.g. /videos/utilities/01.mp4",
      value: formVideo,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormVideo(e.target.value),
      icon: <LuVideo className="w-3.5 h-3.5" />,
      span: "",
    },
  ];

  // Render spinner while checking authentication (Shadcn loading spinner styling)
  if (checkingSession) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-neutral-500 text-sm font-medium tracking-tight">
            Loading Portal...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900 font-sans antialiased md:pb-12 selection:bg-neutral-900 selection:text-white">
      <Toaster richColors position="top-right" />
      {/* Main Navigation Header (Shadcn Style) */}
      <header className="border-b border-neutral-200 bg-white/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-13 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2 sm:gap-3">
              <Logo className="scale-95 sm:scale-90" />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100/80 text-neutral-650 border border-neutral-200/50">
              <LuUser className="w-3.5 h-3.5 text-neutral-500" />
              <span className="text-xs font-semibold">
                {adminUser?.name || adminUser?.email}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="hover:text-red-600 hover:bg-red-50/50 transition-all cursor-pointer h-8 sm:h-9 px-2.5 sm:px-3 text-xs rounded-lg">
              <LuLogOut className="w-3.5 h-3.5 mr-1 sm:mr-1.5" />
              <span>Log Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div className="space-y-0.5 sm:space-y-1">
            <h2 className="text-lg sm:text-2xl md:text-3xl font-semibold md:font-bold tracking-tight text-neutral-900">
              Products Database
            </h2>
            <p className="text-[11px] sm:text-xs md:text-sm text-neutral-550">
              Manage your products database inventory metrics, entry details,
              and categories.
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
              className="inline-flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 h-8.5 sm:h-9 px-3 sm:px-3.5 transition-all cursor-pointer disabled:opacity-50">
              <LuUpload className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" />
              <span>{isImportingCsv ? "Importing..." : "Import CSV"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={products.length === 0 || isLoading}
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 h-8.5 sm:h-9 px-3 sm:px-3.5 transition-all cursor-pointer disabled:opacity-50">
              <LuDownload className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" />
              <span>Export CSV</span>
            </Button>
            <Button
              onClick={handleOpenAddModal}
              className="inline-flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold bg-blue-600 text-white shadow-sm hover:bg-blue-500 h-8.5 sm:h-9 px-3.5 sm:px-4 py-2 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer">
              <LuPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
              <span>Add New Product</span>
            </Button>
          </div>
        </div>

        {/* Statistical Cards Panel */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 md:gap-5">
          {statCardsConfig.map((card) => (
            <StatCard key={card.id} {...card} />
          ))}
        </div>

        {/* Filter and Search Panel (Shadcn Style) */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
          {/* Search bar (Combobox Autocomplete) */}
          <Combobox
            value={searchQuery}
            onValueChange={(val) => setSearchQuery(val || "")}>
            <div className="relative w-full md:w-72">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400 z-10 pointer-events-none">
                <LuSearch className="w-4 h-4" />
              </span>
              <ComboboxInput
                placeholder="Filter products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 h-9 placeholder:text-neutral-400 focus-visible:ring-1 focus-visible:ring-neutral-950 border border-neutral-200 rounded-lg bg-white text-sm"
                showTrigger={false}
              />
              <ComboboxContent className="bg-white border border-neutral-200 shadow-md rounded-lg mt-1 w-full max-h-60 overflow-y-auto">
                <ComboboxList>
                  {products
                    .filter(
                      (p) =>
                        p.name
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase()) ||
                        p.description
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase()),
                    )
                    .slice(0, 5)
                    .map((product) => (
                      <ComboboxItem
                        key={product.id}
                        value={product.name}
                        className="cursor-pointer text-neutral-700 hover:bg-neutral-50 py-1.5 px-3 text-xs">
                        {product.name}
                      </ComboboxItem>
                    ))}
                  {products.filter(
                    (p) =>
                      p.name
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()) ||
                      p.description
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()),
                  ).length === 0 && (
                    <ComboboxEmpty className="py-2 text-center text-neutral-400 text-xs">
                      No matching products
                    </ComboboxEmpty>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </div>
          </Combobox>

          {/* Filtering controls */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Category selection dropdown */}
            <Select
              value={selectedCategory}
              onValueChange={(val) => setSelectedCategory(val || "All")}>
              <SelectTrigger className="w-full sm:w-auto h-9 bg-white text-neutral-700 border-neutral-200 text-xs font-semibold rounded-full px-4 flex items-center justify-between gap-2 cursor-pointer shadow-sm hover:bg-neutral-50 transition-all">
                <span className="flex items-center gap-1.5">
                  <LuLayers className="h-3.5 w-3.5 text-neutral-500" />
                  <span>Category: </span>
                  <SelectValue placeholder="All" />
                </span>
              </SelectTrigger>
              <SelectContent className="bg-white border border-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl shadow-md">
                {["All", "Utilities", "Jewellery", "Dresses"].map((cat) => (
                  <SelectItem key={cat} value={cat} className="cursor-pointer">
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sorting Dropdown */}
            <Select
              value={sortBy}
              onValueChange={(val) => setSortBy(val || "default")}>
              <SelectTrigger className="w-full sm:w-auto h-9 bg-white text-neutral-700 border-neutral-200 text-xs font-semibold rounded-full px-4 flex items-center justify-between gap-2 cursor-pointer shadow-sm hover:bg-neutral-50 transition-all">
                <span className="flex items-center gap-1.5">
                  <LuSlidersHorizontal className="h-3.5 w-3.5 text-blue-500" />
                  <span>Sort: </span>
                  <SelectValue placeholder="Featured" />
                </span>
              </SelectTrigger>
              <SelectContent className="bg-white border border-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl shadow-md">
                {Object.entries(sortLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key} className="cursor-pointer">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Database List Table (Shadcn Table Style) */}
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
            <div className="py-8 md:py-16 text-center">
              <div className="text-neutral-400 text-sm mb-2 font-medium">
                No matching products found.
              </div>
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="text-xs text-neutral-900 font-semibold cursor-pointer">
                Clear all filters
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Modern Table View (Visible only on sm screens and larger) */}
              <div className="hidden sm:block border border-neutral-200/50 rounded-xl overflow-hidden bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.02)]">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-neutral-200/60 hover:bg-transparent bg-neutral-50/60 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                      <TableHead className="h-10 px-5 align-middle text-left font-semibold text-neutral-500">
                        Product
                      </TableHead>
                      <TableHead className="h-10 px-5 align-middle text-left font-semibold text-neutral-500 hidden md:table-cell">
                        Category
                      </TableHead>
                      <TableHead className="h-10 px-5 align-middle text-right font-semibold text-neutral-500">
                        Price
                      </TableHead>
                      <TableHead className="h-10 px-5 align-middle text-left font-semibold text-neutral-500 hidden lg:table-cell">
                        Rating
                      </TableHead>
                      <TableHead className="h-10 px-5 align-middle text-left font-semibold text-neutral-500 hidden xl:table-cell">
                        Status
                      </TableHead>
                      <TableHead className="h-10 px-5 align-middle text-center font-semibold text-neutral-500">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-neutral-100 text-neutral-600">
                    {filteredProducts.map((product) => (
                      <TableRow
                        key={product.id}
                        className="border-b border-neutral-100/70 transition-colors hover:bg-neutral-50/30">
                        <TableCell className="px-5 py-3 align-middle whitespace-normal">
                          <div className="flex items-center gap-3">
                            {/* Video Thumbnail */}
                            <div className="relative w-12 h-12 shrink-0 overflow-hidden rounded bg-neutral-950 border border-neutral-200/20 flex items-center justify-center">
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
                              <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                                <div className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/95 shadow-sm">
                                  <svg
                                    className="w-1.5 h-1.5 text-neutral-800 fill-neutral-800 translate-x-[0.25px]"
                                    viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                </div>
                              </div>
                            </div>

                            <div className="min-w-0">
                              <div className="font-semibold text-neutral-900 leading-normal truncate">
                                {product.name}
                              </div>
                              <div className="text-[11px] text-neutral-400 mt-0.5 max-w-md truncate">
                                {product.description ||
                                  "No description provided."}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-3 align-middle hidden md:table-cell">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-neutral-100 border border-neutral-200/50 text-neutral-600 h-auto">
                            {product.category}
                          </span>
                        </TableCell>
                        <TableCell className="px-5 py-3 align-middle text-right font-bold text-neutral-900">
                          ₹
                          {product.price.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="px-5 py-3 align-middle hidden lg:table-cell">
                          <div className="flex items-center gap-1">
                            <LuStar className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            <span className="font-semibold text-neutral-800 text-xs">
                              {product.rating.toFixed(1)}
                            </span>
                            <span className="text-[10px] text-neutral-450 font-normal">
                              ({product.reviewsCount})
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-3 align-middle hidden xl:table-cell">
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
                        <TableCell className="px-5 py-3 align-middle">
                          <div className="flex items-center justify-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenEditModal(product)}
                              title="Edit Product"
                              className="text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 cursor-pointer h-8 w-8 p-0 rounded">
                              <LuPencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDeleteModal(product)}
                              title="Delete Product"
                              className="text-neutral-500 hover:text-red-650 hover:bg-red-50/50 cursor-pointer h-8 w-8 p-0 rounded border-neutral-250">
                              <LuTrash2 className="w-3.5 h-3.5 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {/* Mobile Modern Card List View (Visible only on mobile screens) */}
              <div className="sm:hidden flex flex-col gap-2 p-2 bg-neutral-50/50">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-lg border border-neutral-200/40 bg-white p-2.5 shadow-[0_1px_2px_0_rgba(0,0,0,0.02)] transition-all duration-200 flex flex-col gap-2">
                    {/* Upper row: Thumbnail and Details */}
                    <div className="flex gap-2.5">
                      {/* Left side: Thumbnail */}
                      <div className="relative w-16 h-16 shrink-0 overflow-hidden rounded bg-neutral-950 border border-neutral-200/20 flex items-center justify-center">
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
                        {/* Tiny play indicator */}
                        <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-xs">
                            <svg
                              className="w-1.5 h-1.5 text-neutral-800 fill-neutral-800 translate-x-[0.5px]"
                              viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>

                      {/* Right side: Details */}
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
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50/70 text-amber-700 text-[9px] font-medium border border-amber-150/40">
                                Bestseller
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Rating row */}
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

                    {/* Actions row */}
                    <div className="flex items-center gap-2 pt-2 border-t border-neutral-100/70">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEditModal(product)}
                        className="flex-1 rounded h-7.5 text-[11px] font-medium text-neutral-600 hover:text-neutral-900 bg-white hover:bg-neutral-50 border-neutral-200 cursor-pointer shadow-none">
                        <LuPencil className="w-3 h-3 mr-1 text-neutral-500" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDeleteModal(product)}
                        className="flex-1 rounded h-7.5 text-[11px] font-medium text-red-600 hover:bg-red-50/40 bg-red-50/10 border-red-100 cursor-pointer shadow-none">
                        <LuTrash2 className="w-3 h-3 mr-1 text-red-500" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      {/* Forms Modal (Add/Edit) (Shadcn Dialog Style) */}
      <Dialog open={isFormModalOpen} onOpenChange={setIsFormModalOpen}>
        <DialogContent className="max-w-lg bg-white border border-neutral-200 shadow-lg text-neutral-950 p-0 overflow-hidden flex flex-col max-h-[90vh] w-[calc(100%-2rem)] gap-0">
          <DialogHeader className="px-4 sm:px-6 pt-5 sm:pt-6 pb-4 flex flex-col space-y-1.5 relative border-b border-neutral-100">
            <DialogTitle className="text-lg font-semibold leading-none tracking-tight text-neutral-900">
              {currentProduct ? "Edit Product Details" : "Create New Product"}
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-400">
              Modify the product parameters in your database catalog.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleFormSubmit}
            className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-6 space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5 flex flex-col justify-end">
                <label className="text-xs font-semibold tracking-tight text-neutral-500">
                  Category *
                </label>
                <RadioGroup07
                  value={formCategory}
                  onValueChange={(val) =>
                    setFormCategory(val as "Utilities" | "Jewellery" | "Dresses")
                  }
                  options={[
                    { value: "Utilities", label: "Utilities" },
                    { value: "Jewellery", label: "Jewellery" },
                    { value: "Dresses", label: "Dresses" },
                  ]}
                />
              </div>

              {/* Standard Form Inputs: Name & Price */}
              {formFields
                .filter((f) => f.id === "name" || f.id === "price")
                .map((field) => (
                  <FormInput key={field.id} {...field} />
                ))}

              {/* Initial Rating (1-5) - c-rating-4 Component */}
              <div className="space-y-1.5 flex flex-col">
                <label className="text-xs font-semibold tracking-tight text-neutral-500">
                  Initial Rating (1-5) *
                </label>
                <div className="flex items-center justify-between h-10 px-3 rounded-lg border border-neutral-200 bg-white">
                  <CRating4
                    value={parseFloat(formRating) || 0}
                    onChange={(newRating) =>
                      setFormRating(newRating.toString())
                    }
                  />
                  <span className="text-[11px] text-neutral-400 font-medium select-none">
                    Click to rate (1–5)
                  </span>
                </div>
              </div>

              {/* Initial Reviews */}
              {formFields
                .filter((f) => f.id === "reviewsCount")
                .map((field) => (
                  <FormInput key={field.id} {...field} />
                ))}

              {/* Secure Cloudinary Video Upload (input-12 component) */}
              <VideoUploadInput
                value={formVideo}
                onChange={(url) => {
                  setFormVideo(url);
                  if (url.trim()) setVideoError(false);
                }}
                isUploading={isUploadingVideo}
                setIsUploading={setIsUploadingVideo}
                hasError={videoError}
              />

              {/* Description */}
              <div className="space-y-1.5 flex flex-col">
                <label className="text-xs font-semibold tracking-tight text-neutral-500">
                  Description *
                </label>
                <textarea
                  rows={5}
                  required
                  value={formDescription}
                  onChange={(e) => {
                    setFormDescription(e.target.value);
                    if (e.target.value.trim()) setDescriptionError(false);
                  }}
                  placeholder="Describe this product catalog entry..."
                  className={`flex w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-950 resize-none ${
                    descriptionError && !formDescription.trim()
                      ? "border-red-500 bg-red-50/30"
                      : "border-neutral-200"
                  }`}></textarea>
                {descriptionError && !formDescription.trim() && (
                  <p className="text-[11px] font-medium text-red-500">
                    Description is required.
                  </p>
                )}
              </div>

              {/* Checkbox Flags */}
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6  pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <Checkbox
                    checked={formIsNew}
                    onCheckedChange={setFormIsNew}
                  />
                  <span className="text-xs text-neutral-655">
                    Mark as New Arrival
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <Checkbox
                    checked={formIsPopular}
                    onCheckedChange={setFormIsPopular}
                  />
                  <span className="text-xs text-neutral-655">
                    Mark as Popular Pick
                  </span>
                </label>
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-neutral-150 flex flex-col-reverse sm:flex-row justify-end gap-2 p-0 -mx-0 -mb-0 bg-transparent border-t-0 mt-8">
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="w-full inline-flex items-center justify-center rounded-md text-xs font-semibold border border-neutral-200 bg-white hover:bg-neutral-50 h-8 px-4 transition-colors cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploadingVideo}
                className="w-full inline-flex items-center justify-center rounded-md text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed h-8 px-4 transition-colors cursor-pointer shadow-sm">
                {isUploadingVideo
                  ? "Optimizing Video..."
                  : currentProduct
                    ? "Save Changes"
                    : "Create Product"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* Delete Confirmation Modal (Shadcn Alert Dialog Style) */}
      <Dialog
        open={isDeleteModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsDeleteModalOpen(false);
            setProductToDelete(null);
          }
        }}>
        <DialogContent
          className="max-w-sm bg-white border border-neutral-200 p-4 sm:p-5 shadow-lg text-neutral-950 w-[calc(100%-2rem)]"
          showCloseButton={false}>
          <DialogHeader className="mb-2.5 flex gap-2">
            <DialogTitle className="font-semibold text-base text-neutral-900 flex items-center gap-2">
              <LuTrash2 className="text-red-655 w-4.5 h-4.5" />
              <span>Delete Catalog Entry?</span>
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="text-neutral-500 text-xs leading-relaxed mb-6 font-medium">
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-neutral-800">
              &quot;{productToDelete?.name}&quot;
            </span>
            ? This action is permanent and cannot be undone.
          </DialogDescription>

          <DialogFooter className="flex flex-col-reverse sm:flex-row justify-end gap-2 p-0 -mx-0 -mb-0 bg-transparent border-t-0">
            <button
              type="button"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setProductToDelete(null);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-md text-xs font-semibold border border-neutral-200 bg-white hover:bg-neutral-50 h-8 px-4 transition-colors cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDeleteConfirm}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-md text-xs font-semibold bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white h-8 px-4 transition-colors cursor-pointer shadow-sm">
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
