import ProductsClient from "@/components/ProductsClient";
import Footer from "@/components/Footer";
import { getProductsServer } from "@/app/utils/productsServer";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProductsServer();
  return <ProductsClient initialProducts={products} footerSlot={<Footer />} />;
}
