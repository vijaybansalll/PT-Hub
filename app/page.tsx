import {
  LuSparkles,
  LuShieldCheck,
  LuGem,
  LuHeartHandshake,
} from "react-icons/lu";
import Hero from "@/components/Hero";
import CategoryShowcase from "@/components/CategoryShowcase";
import HomeClient from "@/components/HomeClient";
import Testimonials from "@/components/Testimonials";
import Faqs from "@/components/Faqs";
import Cta from "@/components/Cta";
import Footer from "@/components/Footer";
import { getProductsServer } from "@/app/utils/productsServer";
import { cn } from "@/app/utils/cn";

export const revalidate = 3600;

const BOUTIQUE_PROMISES = [
  {
    title: "Real Video Previews",
    description:
      "Watch natural-light clips of every dress, ornament, and gadget before you order.",
    icon: LuSparkles,
    cardClass: "bg-blue-50/80 border-blue-200/70",
    iconClass: "bg-blue-600 text-white",
  },
  {
    title: "Handpicked Quality",
    description:
      "Every Chinese import, artificial jewel, and fabric piece is checked before dispatch.",
    icon: LuShieldCheck,
    cardClass: "bg-indigo-50/80 border-indigo-200/70",
    iconClass: "bg-indigo-600 text-white",
  },
  {
    title: "Boutique Aesthetics",
    description:
      "Modern silhouettes and sparkling finishes curated for everyday wear and celebrations.",
    icon: LuGem,
    cardClass: "bg-sky-50/80 border-sky-200/70",
    iconClass: "bg-sky-600 text-white",
  },
  {
    title: "Personal WhatsApp Care",
    description:
      "Ask for sizing, styling tips, or extra clips directly in chat—UPI & COD ready.",
    icon: LuHeartHandshake,
    cardClass: "bg-cyan-50/80 border-cyan-200/70",
    iconClass: "bg-cyan-700 text-white",
  },
];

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
      promisesSlot={
        <section className="mt-8 sm:mt-14 md:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {BOUTIQUE_PROMISES.map((promise) => {
            const Icon = promise.icon;
            return (
              <div
                key={promise.title}
                className={cn(
                  "rounded-xl sm:rounded-2xl border p-3 sm:p-5 transition-all hover:-translate-y-0.5 hover:shadow-md",
                  promise.cardClass,
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl shadow-xs",
                    promise.iconClass,
                  )}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="mt-2.5 sm:mt-4 text-xs sm:text-sm font-bold text-slate-900">
                  {promise.title}
                </h3>
                <p className="mt-1 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                  {promise.description}
                </p>
              </div>
            );
          })}
        </section>
      }
    >
      <Testimonials />
      <Faqs />
      <Cta />
      <Footer />
    </HomeClient>
  );
}
