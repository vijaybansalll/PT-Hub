"use client";

import { useRef, useSyncExternalStore } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useVelocity,
} from "framer-motion";
import { LuStar } from "react-icons/lu";
import StaggerTitle from "@/components/StaggerTitle";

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
const BASE_SPEED_PX_PER_SEC = 52;

export default function Testimonials() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const offsetPxRef = useRef(0);
  const x = useMotionValue(0);
  const reducedMotion = Boolean(useReducedMotion());

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  // Clone the track client-side only so SSR HTML carries each quote once
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useAnimationFrame((_, delta) => {
    if (reducedMotion || !mounted || pausedRef.current) return;

    const track = trackRef.current;
    if (!track) return;

    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;

    const dt = Math.min(delta, 64) / 1000;
    const rawVel = scrollVelocity.get();
    const boost = Math.min(Math.abs(rawVel) / 600, 3.5);
    const direction = rawVel < -40 ? -1 : 1;

    offsetPxRef.current -=
      BASE_SPEED_PX_PER_SEC * (1 + boost) * direction * dt;

    if (offsetPxRef.current <= -halfWidth) {
      offsetPxRef.current += halfWidth;
    } else if (offsetPxRef.current > 0) {
      offsetPxRef.current -= halfWidth;
    }

    x.set(offsetPxRef.current);
  });

  return (
    <section
      aria-label="Customer stories"
      className="w-full overflow-hidden border-t border-[var(--c-line)] bg-[#efede6] py-16 sm:py-24"
    >
      <div className="mx-auto mb-10 flex max-w-[1440px] flex-col justify-between gap-4 px-[var(--gutter)] sm:mb-12 md:flex-row md:items-end">
        <StaggerTitle
          text="Voices from Barnala."
          className="font-display text-[clamp(2rem,3.8vw,3.3rem)] leading-[1.0] tracking-[-0.03em] text-[#11161e]"
        />
        <p className="max-w-md text-sm leading-relaxed text-[var(--c-muted)] sm:text-base">
          Real shoppers talking about fabric drape, kundan shine, and everyday
          home finds ordered on WhatsApp.
        </p>
      </div>

      <div
        className="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        onFocusCapture={() => {
          pausedRef.current = true;
        }}
        onBlurCapture={() => {
          pausedRef.current = false;
        }}
      >
        <motion.div
          ref={trackRef}
          style={reducedMotion ? undefined : { x }}
          className="flex w-max gap-4 py-2 will-change-transform sm:gap-6"
        >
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
        </motion.div>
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
      className="flex w-[290px] shrink-0 flex-col justify-between gap-6 rounded-md border border-[var(--c-line)] bg-white p-6 transition-colors duration-200 hover:border-[#2563eb]/40 sm:w-[390px] sm:p-7"
    >
      <div>
        <div className="mb-5 flex items-center justify-between gap-2">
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

        <blockquote className="text-sm leading-[1.6] text-[#11161e]/85 sm:text-[15px]">
          &ldquo;{testimonial.content}&rdquo;
        </blockquote>
      </div>

      <figcaption className="border-t border-[var(--c-line)] pt-4">
        <p className="font-display text-lg leading-none text-[#11161e]">
          {testimonial.name}
        </p>
        <p className="mt-1.5 text-xs text-[var(--c-muted)]">
          {testimonial.location}
        </p>
      </figcaption>
    </figure>
  );
}
