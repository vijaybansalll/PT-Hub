"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import StaggerTitle from "@/components/StaggerTitle";
import { cn } from "@/app/utils/cn";

interface FAQItem {
  id: string;
  title: string;
  content: string;
}

const FAQ_QUESTIONS: FAQItem[] = [
  {
    id: "item-1",
    title: "What does PT Hub specialize in?",
    content:
      "PT Hub stocks three curated collections: women's dresses and suit sets, artificial kundan and pearl jewellery, and smart Chinese home and kitchen utilities.",
  },
  {
    id: "item-2",
    title: "How do I place an order?",
    content:
      "Open any item, watch its product video preview, and tap Order via WhatsApp. A pre-filled chat opens with the item name and price so we can confirm availability, size, or color directly.",
  },
  {
    id: "item-3",
    title: "How do delivery and payments work?",
    content:
      "Orders are confirmed personally on WhatsApp with clear dispatch updates. We accept UPI and bank transfers.",
  },
  {
    id: "item-4",
    title: "Can I ask for close-up videos before buying?",
    content:
      "Yes. Every listing already includes a real clip, and on WhatsApp we are happy to record extra close-ups of fabric weave, embroidery, or stone finish before you confirm.",
  },
  {
    id: "item-5",
    title: "What kinds of Chinese finds do you stock?",
    content:
      "Home and kitchen organizers, airtight grain canisters, compact desk trays, cleaning tools, and practical daily helpers picked for build quality and everyday usefulness.",
  },
];

export default function Faqs() {
  const [openId, setOpenId] = useState<string | null>("item-1");

  const toggleQuestion = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-label="Frequently asked questions"
      className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] py-16 sm:py-24 lg:py-28"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <StaggerTitle
            text="Common questions."
            className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.03em] text-[#11161e]"
          />
          <p className="mt-4 text-sm sm:text-base text-[var(--c-muted)] max-w-xs leading-relaxed">
            Ordering, payments, dispatch updates, and how our video previews
            work.
          </p>
        </div>

        <div className="lg:col-span-8 border-t border-[var(--c-line)] divide-y divide-[var(--c-line)]">
          {FAQ_QUESTIONS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggleQuestion(item.id)}
                  className="group flex w-full items-center justify-between gap-6 py-5 sm:py-6 text-left cursor-pointer focus-visible:outline-offset-2"
                >
                  <span
                    className={cn(
                      "font-display text-lg sm:text-2xl leading-snug tracking-[-0.015em] transition-colors duration-200",
                      isOpen
                        ? "text-[#2563eb]"
                        : "text-[#11161e] group-hover:text-[#2563eb]",
                    )}
                  >
                    {item.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isOpen
                        ? "border-[#2563eb] bg-[#2563eb] text-white rotate-45"
                        : "border-[var(--c-line-strong)] text-[#11161e] group-hover:border-[#2563eb] group-hover:text-[#2563eb]",
                    )}
                  >
                    <LuPlus className="h-4 w-4" />
                  </span>
                </button>

                {/* Interruptible CSS grid-template-rows disclosure */}
                <div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  data-open={isOpen}
                  className="faq-panel"
                >
                  <div className="faq-panel-inner">
                    <p className="pb-6 pr-8 text-sm sm:text-base text-[var(--c-muted)] leading-[1.65] max-w-2xl">
                      {item.content}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
