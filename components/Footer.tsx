import React from "react";
import Link from "next/link";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { LuPhone } from "react-icons/lu";
import Logo from "./Logo";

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

  const socialLinks = [
    {
      label: "Instagram",
      href: "https://www.instagram.com/pthubb",
      icon: <FaInstagram className="h-4 w-4" />,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/${whatsapp}`,
      icon: <FaWhatsapp className="h-4 w-4" />,
    },
    {
      label: "Phone Call",
      href: `tel:${cleanPhone}`,
      icon: <LuPhone className="h-4 w-4" />,
    },
  ];

  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white text-slate-600 transition-colors duration-300 w-full font-sans py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-slate-100">
          {/* Brand Column */}
          <div className="space-y-3">
            <Logo />
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xs">
              Curated women&apos;s dresses, radiant artificial jewellery, and
              clever Chinese lifestyle finds with real video previews.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  aria-label={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all hover:scale-105 shadow-2xs cursor-pointer"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Shop Column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Collections
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-blue-600 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-blue-600 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Concierge Column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Order Support
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-3">
              Questions about sizing, styling, or COD availability? Reach out
              directly on WhatsApp.
            </p>
            <div className="space-y-1.5 text-xs sm:text-sm font-semibold text-slate-800">
              <a
                href={`tel:${cleanPhone}`}
                className="flex items-center gap-2 hover:text-blue-600 transition-colors"
              >
                <LuPhone className="h-3.5 w-3.5 text-blue-600" />
                <span>{phone}</span>
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-emerald-600 transition-colors"
              >
                <FaWhatsapp className="h-4 w-4 text-emerald-600" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </div>
        </div>

        {/* Lower footer copyright */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center text-slate-400 text-[11px] sm:text-xs">
          <p>&copy; {new Date().getFullYear()} PT Hub. All rights reserved.</p>
          <p>Chinese Finds • Artificial Jewellery • Women&apos;s Dresses</p>
        </div>
      </div>
    </footer>
  );
}
