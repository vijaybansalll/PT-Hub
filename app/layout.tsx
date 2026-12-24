import type { Metadata } from "next";
import { Bodoni_Moda, Hanken_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/app/utils/cn";
import NavigationMenuMobile from "@/components/navigation-menu-08";
import { PageLadderTransition } from "@/components/PageLadderTransition";
import { Motion } from "@/components/Motion";
import { Toaster } from "@/components/ui/sonner";

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const bodoniModa = Bodoni_Moda({
  variable: "--font-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pthub.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PT Hub: Dresses, Artificial Jewellery & Smart Chinese Finds",
    template: "%s | PT Hub",
  },
  description:
    "Browse real daylight video previews of women's dresses, kundan and pearl artificial jewellery, and smart Chinese home finds. Order personally via WhatsApp.",
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "PT Hub",
    title: "PT Hub: Dresses, Artificial Jewellery & Smart Chinese Finds",
    description:
      "Real product videos for women's dresses, artificial jewellery, and smart Chinese home finds in Barnala. Confirm on WhatsApp with UPI or bank transfer.",
    images: ["/assets/images/bg-hero.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PT Hub: Dresses, Artificial Jewellery & Smart Chinese Finds",
    description:
      "Curated dresses, artificial jewellery, and smart Chinese finds with real video previews before you order.",
    images: ["/assets/images/bg-hero.jpg"],
  },
};

const flagsScript = `document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "PT Hub",
  description:
    "Curated boutique storefront in Barnala offering women's dresses, artificial jewellery, and smart Chinese home finds with real video previews.",
  url: siteUrl,
  telephone: "+91 78890 28597",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Barnala",
    addressRegion: "Punjab",
    addressCountry: "IN",
  },
  sameAs: ["https://www.instagram.com/pthubb"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        hankenGrotesk.variable,
        bodoniModa.variable,
        geistMono.variable,
        "h-full antialiased",
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: flagsScript }} />
      </head>
      <body className="min-h-full flex flex-col overflow-x-clip bg-[var(--c-bg)] text-[var(--c-fg)] pb-20 md:pb-0">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>

        {/* Synchronized 5-column ladder page transition (matches realestate-next) */}
        <PageLadderTransition />

        {/* Non-blocking fine-pointer label follower (native cursor remains visible) */}
        <div id="cursor" aria-hidden="true">
          <span data-cursor-label />
        </div>

        {children}

        <NavigationMenuMobile />
        <Toaster richColors position="bottom-right" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Motion />
      </body>
    </html>
  );
}
