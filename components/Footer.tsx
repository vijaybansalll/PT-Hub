import React from "react";
import Link from "next/link";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { LuPhone } from "react-icons/lu";
import Logo from "./Logo";

export default function Footer() {
  const phone = process.env.CONTACT_PHONE || "+91 78890 28597";
  const whatsapp = process.env.CONTACT_WHATSAPP || "917889028597";
  const cleanPhone = phone.replace(/\s+/g, "");

  const navLinks = [
    { label: "Shop All", href: "/products" },
    { label: "Women's Dresses", href: "/products?category=Dresses" },
    { label: "Artificial Jewellery", href: "/products?category=Jewellery" },
    { label: "Chinese Finds", href: "/products?category=Utilities" },
  ];

  const socialLinks = [
    {
      label: "Instagram",
      href: "https://www.instagram.com/pthubb",
      icon: <FaInstagram className="h-4.5 w-4.5" />,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/${whatsapp}`,
      icon: <FaWhatsapp className="h-4.5 w-4.5" />,
    },
    {
      label: "Phone Call",
      href: `tel:${cleanPhone}`,
      icon: <LuPhone className="h-4.5 w-4.5" />,
    },
  ];

  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white text-slate-600 transition-colors duration-300 w-full font-sans py-6 md:py-12">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 items-center pb-4 md:pb-8 border-b border-slate-100">
          {/* Left Side: Original Logo */}
          <div className="flex justify-center md:justify-start">
            <Logo />
          </div>

          {/* Center: Useful Links */}
          <div className="flex justify-center">
            <nav>
              <ul className="flex flex-wrap justify-center gap-3 sm:gap-5 md:gap-6 text-[11px] sm:text-xs md:text-sm font-semibold text-slate-600">
                {navLinks.map((link) => (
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
            </nav>
          </div>

          {/* Right Side: Social Icons */}
          <div className="flex justify-center md:justify-end gap-2.5 sm:gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                aria-label={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all hover:scale-105 shadow-2xs cursor-pointer"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Lower footer copyright */}
        <div className="pt-4 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center text-slate-400 text-[11px] sm:text-xs">
          <p>&copy; {new Date().getFullYear()} PT Hub. All rights reserved.</p>
          <p>Chinese Finds • Artificial Jewellery • Women&apos;s Dresses</p>
        </div>
      </div>
    </footer>
  );
}
