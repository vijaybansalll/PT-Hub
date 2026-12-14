"use client";

import React from "react";
import Image from "next/image";
import { LuStar, LuMessageSquare } from "react-icons/lu";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  rating: number;
  content: string;
  itemBought: string;
  accentGradient: string;
  tagClass: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Harpreet Kaur",
    role: "Handiaya Bazar, Barnala",
    rating: 5,
    content:
      "Mera sona te chandi de gahne bilkul naye varge ho gaye! Eh sonic cleaner bhut vadiya kam karda hai. Ghare baithe hi safai ho jandi.",
    itemBought: "Sonic-Wash Cleaner",
    accentGradient: "from-cyan-600 to-blue-600",
    tagClass: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
  },
  {
    id: "t2",
    name: "Manpreet Kaur",
    role: "Boutique Owner, Sadar Bazar",
    rating: 5,
    content:
      "Sade boutique lai eh traditional Punjabi suits te dresses da fabric bhut ghaint te unique aa ji. Customer fitting te color dekh ke khush hunde ne.",
    itemBought: "Designer Dress Set",
    accentGradient: "from-sky-600 to-blue-600",
    tagClass: "bg-sky-50 text-sky-800 border-sky-200/80",
  },
  {
    id: "t3",
    name: "Rajwant Kaur",
    role: "Educator, KC Road",
    rating: 5,
    content:
      "School te ghare daily use lai Chinese smart organizers te accessories bhut kam de ne. Design v modern te bilkul value for money hai.",
    itemBought: "Smart Desk Organizer",
    accentGradient: "from-blue-600 to-indigo-600",
    tagClass: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
  {
    id: "t4",
    name: "Baljit Kaur",
    role: "Fashion Tailor, Dhula Road",
    rating: 5,
    content:
      "Main apne suit designs naal match krn lai eh artificial kundan pendant mangvaeya si. Esdi chamak te finishing bilkul real vargi hai!",
    itemBought: "Kundan Statement Set",
    accentGradient: "from-indigo-600 to-blue-700",
    tagClass: "bg-indigo-50 text-indigo-800 border-indigo-200/80",
  },
  {
    id: "t5",
    name: "Amritpal Kaur",
    role: "Homemaker, Club Road",
    rating: 5,
    content:
      "Kitchen vich chawal te dalan sambhalna bhut saukha ho gya. Scaling cup naal bilkul sahi naap milda. Sade ghar vich aidi smart chiz di lod si!",
    itemBought: "Culinary Rice Dispenser",
    accentGradient: "from-cyan-600 to-sky-600",
    tagClass: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
  },
  {
    id: "t6",
    name: "Jasvir Kaur",
    role: "Boutique Designer, Patiala Road",
    rating: 5,
    content:
      "Embroidery da kamm bhut hi bariki naal kita hoya hai ji. Fabric te pastel shades no. 1 ne. Main special orders lai PT Hub to hi shopping krdi haan.",
    itemBought: "Embroidered Festive Suit",
    accentGradient: "from-blue-600 to-sky-500",
    tagClass: "bg-sky-50 text-sky-800 border-sky-200/80",
  },
];

export default function Testimonials() {
  const doubleRow1 = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section className="relative w-full py-7 sm:py-12 md:py-16 border-t border-slate-200/80 overflow-hidden font-sans">
      {/* Contextual Background Photo */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        <Image
          src="/assets/images/bg-dresses.jpg"
          alt="Boutique studio backdrop"
          fill
          sizes="100vw"
          className="object-cover object-center opacity-25"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-slate-50/92 via-blue-50/88 to-slate-50/95 backdrop-blur-[2px]" />

      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 mb-4 sm:mb-6 md:mb-10 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-blue-700 border border-blue-200/80 shadow-2xs">
          <LuMessageSquare className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600" />
          <span>Customer Stories</span>
        </div>
        <h2 className="mt-2 sm:mt-3 font-display font-bold text-xl sm:text-4xl text-slate-900 tracking-tight">
          Trusted by{" "}
          <span className="italic font-semibold text-blue-600">Tastemakers</span>
        </h2>
        <p className="mt-1 sm:mt-2 max-w-2xl text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
          Real stories from shoppers styling their wardrobes with our women&apos;s
          dresses, artificial jewellery, and clever Chinese home finds.
        </p>
      </div>

      {/* Marquee Row */}
      <div className="flex overflow-hidden w-full select-none [mask-image:linear-gradient(to_right,transparent,white_8%,white_92%,transparent)]">
        <div className="flex gap-3 sm:gap-5 w-max shrink-0 animate-marquee hover:[animation-play-state:paused] py-1.5">
          {doubleRow1.map((testimonial, idx) => (
            <TestimonialCard
              key={`${testimonial.id}-row1-${idx}`}
              testimonial={testimonial}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const initials = testimonial.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="w-[260px] sm:w-[375px] shrink-0 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200/80 bg-white/95 shadow-sm flex flex-col justify-between hover:shadow-lg hover:shadow-blue-950/5 hover:border-blue-300 transition-all duration-300 backdrop-blur-sm">
      <div>
        {/* Stars and Bought Tag */}
        <div className="flex items-center justify-between mb-2.5 sm:mb-4 gap-2">
          <div className="flex items-center gap-0.5">
            {[...Array(testimonial.rating)].map((_, i) => (
              <LuStar key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <span
            className={`text-[9px] sm:text-[10px] font-bold px-2 sm:px-2.5 py-0.5 rounded-full border ${testimonial.tagClass}`}
          >
            {testimonial.itemBought}
          </span>
        </div>

        {/* Content */}
        <p className="text-[11px] sm:text-sm text-slate-600 leading-relaxed italic mb-3 sm:mb-4">
          &ldquo;{testimonial.content}&rdquo;
        </p>
      </div>

      {/* Author Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 border-t border-slate-100 pt-2.5 sm:pt-3">
        <div
          className={`flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${testimonial.accentGradient} text-white text-[10px] sm:text-xs font-extrabold shadow-sm select-none`}
        >
          {initials}
        </div>
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-none">
            {testimonial.name}
          </h4>
          <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 mt-1 block">
            {testimonial.role}
          </span>
        </div>
      </div>
    </div>
  );
}
