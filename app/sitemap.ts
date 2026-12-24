import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pthub.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/products",
    "/products?category=Dresses",
    "/products?category=Jewellery",
    "/products?category=Utilities",
    "/favorites",
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : route === "/products" ? 0.9 : 0.7,
  }));
}
