import type { Metadata } from "next";
import ProductsClient from "@/components/ProductsClient";
import Footer from "@/components/Footer";
import { getProductsServer } from "@/app/utils/productsServer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalog",
  description:
    "Browse the full PT Hub catalog of women's dresses, kundan and pearl artificial jewellery, and smart Chinese home finds with real video previews.",
};

export default async function ProductsPage() {
  const products = await getProductsServer();
  return <ProductsClient initialProducts={products} footerSlot={<Footer />} />;
}
