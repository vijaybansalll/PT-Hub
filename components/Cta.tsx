"use client";

import React from "react";
import Image from "next/image";
import { LuSparkles, LuPhone, LuMessageCircle } from "react-icons/lu";

interface CtaProps {
  title?: string;
  description?: string;
}

export default function Cta({
  title = "Looking for a Specific Dress, Jewellery Set, or Smart Find?",
  description = "Message our team directly on WhatsApp for personal styling recommendations, close-up product videos, and early access to new arrivals.",
}: CtaProps) {
  const phone = process.env.CONTACT_PHONE || "+91 78890 28597";
  const whatsapp = process.env.CONTACT_WHATSAPP || "917889028597";
  const cleanPhone = phone.replace(/\s+/g, "");

  return (
    <section className="mx-auto w-full max-w-5xl px-3.5 sm:px-6 lg:px-8 pb-8 sm:pb-14 pt-2 sm:pt-4 font-sans">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-blue-800/30 px-4 py-7 sm:px-12 sm:py-14 text-center shadow-xl shadow-blue-950/15">
        {/* Contextual Background Photo */}
        <Image
          src="/assets/images/bg-hero.jpg"
          alt="PT Hub curated boutique concierge"
          fill
          quality={70}
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-cover object-center"
        />

        {/* Deep Professional Blue Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-900/88 via-blue-950/84 to-indigo-950/88" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md px-3 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-sky-100 border border-white/20">
            <LuSparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-sky-300" />
            <span>Personal Boutique Concierge</span>
          </div>

          <h2 className="mt-3 sm:mt-4 max-w-2xl font-display font-bold text-xl sm:text-4xl text-white tracking-tight leading-tight">
            {title}
          </h2>

          <p className="mt-2 sm:mt-3 max-w-xl text-xs sm:text-sm md:text-base text-blue-100/90 leading-relaxed">
            {description}
          </p>

          <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-400 hover:to-indigo-400 px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-blue-950/30 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
            >
              <LuMessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Chat on WhatsApp</span>
            </a>

            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/95 hover:bg-blue-50 px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold text-slate-900 shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              <LuPhone className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600" />
              <span>Call Support</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
