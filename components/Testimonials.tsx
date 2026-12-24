"use client";

import { useRef, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { LuStar } from "react-icons/lu";
import { onScroll, prefersReducedMotion } from "@/lib/engine";
import { usePage } from "@/lib/engine/next";

interface Testimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  content: string;
  itemBought: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Harpreet Kaur",
    location: "Handiaya Bazar, Barnala",
    rating: 5,
    content:
      "Mera sona te chandi de gahne bilkul naye varge ho gaye! Eh sonic cleaner bhut vadiya kam karda hai. Ghare baithe hi safai ho jandi.",
    itemBought: "Sonic-Wash Cleaner",
  },
  {
    id: "t2",
    name: "Manpreet Kaur",
    location: "Sadar Bazar, Barnala",
    rating: 5,
    content:
      "Sade boutique lai eh traditional Punjabi suits te dresses da fabric bhut ghaint te unique aa ji. Customer fitting te color dekh ke khush hunde ne.",
    itemBought: "Designer Dress Set",
  },
  {
    id: "t3",
    name: "Rajwant Kaur",
    location: "KC Road, Barnala",
    rating: 5,
    content:
      "School te ghare daily use lai Chinese smart organizers te accessories bhut kam de ne. Design v modern te bilkul value for money hai.",
    itemBought: "Smart Desk Organizer",
  },
  {
    id: "t4",
    name: "Baljit Kaur",
    location: "Dhula Road, Barnala",
    rating: 5,
    content:
      "Main apne suit designs naal match krn lai eh artificial kundan pendant mangvaeya si. Esdi chamak te finishing bilkul real vargi hai!",
    itemBought: "Kundan Statement Set",
  },
  {
    id: "t5",
    name: "Amritpal Kaur",
    location: "Club Road, Barnala",
    rating: 5,
    content:
      "Kitchen vich chawal te dalan sambhalna bhut saukha ho gya. Scaling cup naal bilkul sahi naap milda. Sade ghar vich aidi smart chiz di lod si!",
    itemBought: "Culinary Rice Dispenser",
  },
  {
    id: "t6",
    name: "Jasvir Kaur",
    location: "Patiala Road, Barnala",
    rating: 5,
    content:
      "Embroidery da kamm bhut hi bariki naal kita hoya hai ji. Fabric te pastel shades no. 1 ne. Main special orders lai PT Hub to hi shopping krdi haan.",
    itemBought: "Embroidered Festive Suit",
  },
];

const emptySubscribe = () => () => {};

export default function Testimonials() {
  const trackRef = useRef<HTMLDivElement>(null);
  const loopRef = useRef<gsap.core.Tween | null>(null);
  // Clone the track client-side only so SSR HTML carries each quote once
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  usePage(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    const loop = gsap.to(track, {
      xPercent: -50,
      ease: "none",
      duration: 44,
      repeat: -1,
    });
    loopRef.current = loop;

    const off = onScroll(({ velocity }) => {
      if (track.matches(":hover")) return;
      const clamped = Math.min(Math.abs(velocity) / 14, 3.5);
      const dir = velocity < -0.5 ? -1 : 1;
      gsap.to(loop, {
        timeScale: dir * (1 + clamped),
        duration: 0.45,
        overwrite: true,
        onComplete: () => {
          gsap.to(loop, { timeScale: 1, duration: 1.2, ease: "power2.out" });
        },
      });
    });

    return () => {
      off();
      loop.kill();
      loopRef.current = null;
    };
  });

  return (
    <section
      aria-label="Customer stories"
      className="w-full border-t border-[var(--c-line)] bg-[#efede6] py-16 sm:py-24 overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-[var(--gutter)] mb-10 sm:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <h2
          data-split="words"
          className="font-display text-[clamp(2rem,3.8vw,3.3rem)] leading-[1.0] tracking-[-0.03em] text-[#11161e]"
        >
          Voices from Barnala.
        </h2>
        <p className="max-w-md text-sm sm:text-base text-[var(--c-muted)] leading-relaxed">
          Real shoppers talking about fabric drape, kundan shine, and everyday
          home finds ordered on WhatsApp.
        </p>
      </div>

      <div
        className="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        onMouseEnter={() => {
          if (loopRef.current) {
            gsap.to(loopRef.current, {
              timeScale: 0,
              duration: 0.35,
              overwrite: true,
            });
          }
        }}
        onMouseLeave={() => {
          if (loopRef.current) {
            gsap.to(loopRef.current, {
              timeScale: 1,
              duration: 0.6,
              overwrite: true,
            });
          }
        }}
      >
        <div ref={trackRef} className="flex w-max gap-4 sm:gap-6 py-2">
          {TESTIMONIALS.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
          {mounted &&
            TESTIMONIALS.map((testimonial) => (
              <TestimonialCard
                key={`${testimonial.id}-clone`}
                testimonial={testimonial}
                isClone
              />
            ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({
  testimonial,
  isClone = false,
}: {
  testimonial: Testimonial;
  isClone?: boolean;
}) {
  return (
    <figure
      aria-hidden={isClone || undefined}
      className="w-[290px] sm:w-[390px] shrink-0 rounded-md border border-[var(--c-line)] bg-white p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200 hover:border-[#2563eb]/40"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-5">
          <div
            className="flex items-center gap-0.5"
            aria-label={`${testimonial.rating} out of 5 stars`}
          >
            {[...Array(testimonial.rating)].map((_, i) => (
              <LuStar
                key={i}
                className="h-3.5 w-3.5 fill-[#8b6d43] text-[#8b6d43]"
                aria-hidden="true"
              />
            ))}
          </div>
          <span className="text-xs font-medium text-[#2563eb]">
            {testimonial.itemBought}
          </span>
        </div>

        <blockquote className="text-sm sm:text-[15px] text-[#11161e]/85 leading-[1.6]">
          &ldquo;{testimonial.content}&rdquo;
        </blockquote>
      </div>

      <figcaption className="border-t border-[var(--c-line)] pt-4">
        <p className="font-display text-lg leading-none text-[#11161e]">
          {testimonial.name}
        </p>
        <p className="text-xs text-[var(--c-muted)] mt-1.5">
          {testimonial.location}
        </p>
      </figcaption>
    </figure>
  );
}
