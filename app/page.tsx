import Hero from "@/components/Hero";
import CategoryShowcase from "@/components/CategoryShowcase";
import HomeClient from "@/components/HomeClient";
import ShowroomStory from "@/components/ShowroomStory";
import HowItWorks from "@/components/HowItWorks";
import FeaturesSection from "@/components/FeaturesSection";
import Testimonials from "@/components/Testimonials";
import Faqs from "@/components/Faqs";
import Cta from "@/components/Cta";
import Footer from "@/components/Footer";
import { getProductsServer } from "@/app/utils/productsServer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getProductsServer();

  return (
    <HomeClient
      initialProducts={products}
      heroSlot={
        <>
          <Hero />
          <CategoryShowcase />
        </>
      }
      storySlot={
        <>
          <ShowroomStory />
          <HowItWorks />
        </>
      }
      promisesSlot={<FeaturesSection />}
    >
      <Testimonials />
      <Faqs />
      <Cta />
      <Footer />
    </HomeClient>
  );
}
