import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/app/utils/cn";
import NavigationMenuMobile from "@/components/navigation-menu-08";
import { Toaster } from "@/components/ui/sonner";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PT Hub — Chinese Products, Artificial Jewellery & Women's Dresses",
  description:
    "Discover smart Chinese lifestyle products, dazzling artificial jewellery, and elegant women's dresses curated for modern taste at PT Hub.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        plusJakarta.variable,
        cormorant.variable,
        geistMono.variable,
        "h-full antialiased",
      )}
    >
      <body className="min-h-full flex flex-col overflow-x-hidden bg-slate-50 text-slate-900 pb-14 md:pb-0 selection:bg-blue-100 selection:text-blue-950">
        {children}
        <NavigationMenuMobile />
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}
