import type { Metadata } from "next";
import FavoritesClient from "@/components/FavoritesClient";
import Footer from "@/components/Footer";
import { getProductsServer } from "@/app/utils/productsServer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved Wishlist",
  description:
    "Your saved women's dresses, artificial jewellery, and smart Chinese home finds ready to confirm on WhatsApp.",
};

export default async function FavoritesPage() {
  const products = await getProductsServer();
  return <FavoritesClient initialProducts={products} footerSlot={<Footer />} />;
}
