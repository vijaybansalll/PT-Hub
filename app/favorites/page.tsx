import FavoritesClient from "@/components/FavoritesClient";
import Footer from "@/components/Footer";
import { getProductsServer } from "@/app/utils/productsServer";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const products = await getProductsServer();
  return <FavoritesClient initialProducts={products} footerSlot={<Footer />} />;
}
