import Link from "next/link";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { LuPhone } from "react-icons/lu";
import FooterWordmark from "./FooterWordmark";

export default function Footer() {
  const phone = process.env.CONTACT_PHONE || "+91 78890 28597";
  const whatsapp = process.env.CONTACT_WHATSAPP || "917889028597";
  const cleanPhone = phone.replace(/\s+/g, "");

  const shopLinks = [
    { label: "All Collections", href: "/products" },
    { label: "Women's Dresses", href: "/products?category=Dresses" },
    { label: "Artificial Jewellery", href: "/products?category=Jewellery" },
    { label: "Chinese Finds", href: "/products?category=Utilities" },
  ];

  const quickLinks = [
    { label: "Home", href: "/" },
    { label: "Saved Wishlist", href: "/favorites" },
    { label: "New Arrivals", href: "/products?new=1" },
    { label: "Bestsellers", href: "/products?popular=1" },
  ];

  return (
    <footer className="mt-auto border-t border-[var(--c-line)] bg-[var(--c-bg)] text-[#11161e] w-full">
      <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-14 sm:pt-20 pb-10">
        {/* Top architectural link grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[var(--c-line)]">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm sm:text-base text-[var(--c-muted)] max-w-sm leading-relaxed">
              Curated women&apos;s dresses, kundan and pearl jewellery, and smart
              Chinese home finds from Barnala. Real video previews before every
              order.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                aria-label="Instagram"
                href="https://www.instagram.com/pthubb"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--c-line-strong)] text-[#11161e] hover:bg-[#11161e] hover:text-[#f6f5f1] transition-colors"
              >
                <FaInstagram className="h-4 w-4" />
              </a>
              <a
                aria-label="WhatsApp"
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--c-line-strong)] text-[#11161e] hover:bg-[#11161e] hover:text-[#f6f5f1] transition-colors"
              >
                <FaWhatsapp className="h-4 w-4" />
              </a>
              <a
                aria-label="Phone call"
                href={`tel:${cleanPhone}`}
                className="flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--c-line-strong)] text-[#11161e] hover:bg-[#11161e] hover:text-[#f6f5f1] transition-colors"
              >
                <LuPhone className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-[#11161e] mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--c-muted)]">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="nav-draw hover:text-[#11161e] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-[#11161e] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--c-muted)]">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="nav-draw hover:text-[#11161e] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-[#11161e] mb-4">
              Counter &amp; Support
            </h3>
            <p className="text-sm text-[var(--c-muted)] leading-relaxed mb-3">
              Barnala, Punjab. UPI and bank transfer confirmed directly on
              WhatsApp.
            </p>
            <div className="space-y-2 text-sm font-medium text-[#11161e]">
              <a
                href={`tel:${cleanPhone}`}
                className="inline-link block w-fit tabular-nums"
              >
                {phone}
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link block w-fit"
              >
                WhatsApp Concierge
              </a>
            </div>
          </div>
        </div>

        {/* Monumental staggered display wordmark matching the ptHub logo */}
        <FooterWordmark />

        {/* Bottom colophon (right padding keeps floating contact button clear on desktop) */}
        <div className="pt-4 border-t border-[var(--c-line)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--c-muted)] lg:pr-20">
          <p>&copy; {new Date().getFullYear()} PT Hub, Barnala. All rights reserved.</p>
          <p>Dresses, artificial jewellery, and smart Chinese finds.</p>
        </div>
      </div>
    </footer>
  );
}
