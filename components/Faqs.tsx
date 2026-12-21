"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { LuChevronDown, LuCircleHelp } from "react-icons/lu";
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
      "PT Hub is a curated boutique offering stylish women's dresses and suit sets, eye-catching artificial jewellery, and clever Chinese lifestyle & home utility products—all handpicked for quality and value.",
  },
  {
    id: "item-2",
    title: "How do I place an order?",
    content:
      "Browse any collection, watch the product video preview, and tap 'Order via WhatsApp'. It opens a pre-filled WhatsApp message with the item name and price so we can confirm availability, sizing, or color right away.",
  },
  {
    id: "item-3",
    title: "How do you handle delivery and payments?",
    content:
      "All orders are confirmed personally on WhatsApp so you get tailored shipping updates. We accept UPI, bank transfers, and Cash on Delivery (COD) for Barnala and nearby areas.",
  },
  {
    id: "item-4",
    title: "Can I see close-up photos or videos of dresses and jewellery before buying?",
    content:
      "Yes! Every listing includes a real product video, and when you message us on WhatsApp we are happy to share extra close-up clips, fabric drape views, or styling suggestions before you confirm.",
  },
  {
    id: "item-5",
    title: "What kinds of Chinese products and artificial jewellery do you carry?",
    content:
      "Our Chinese Finds range from aesthetic home & kitchen organizers to smart beauty helpers. Our artificial jewellery spans lightweight kundan, pearl drops, festive chokers, and everyday statement pieces.",
  },
];

export default function Faqs() {
  const [openId, setOpenId] = useState<string | null>("item-1");

  const toggleQuestion = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="mx-auto w-full max-w-3xl space-y-4 sm:space-y-6 px-3.5 sm:px-6 lg:px-8 py-7 sm:py-10 md:py-14 font-sans">
      <div className="space-y-2 sm:space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-blue-700 border border-blue-200/80">
          <LuCircleHelp className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600" />
          <span>Support Center</span>
        </div>
        <h2 className="font-display font-bold text-xl sm:text-4xl text-slate-900 tracking-tight">
          Frequently Asked{" "}
          <span className="italic font-semibold text-blue-600">Questions</span>
        </h2>
        <p className="max-w-2xl text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
          Everything you need to know about ordering our dresses, artificial
          jewellery, and Chinese lifestyle imports.
        </p>
      </div>

      <div className="rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white/95 divide-y divide-slate-100 overflow-hidden shadow-sm backdrop-blur-sm">
        {FAQ_QUESTIONS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className={cn(
                "transition-colors duration-200 border-l-2",
                isOpen
                  ? "border-l-blue-600 bg-blue-50/25"
                  : "border-l-transparent",
              )}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => toggleQuestion(item.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4.5 text-left text-xs sm:text-base font-bold text-slate-900 hover:text-blue-600 focus:outline-none transition-colors cursor-pointer"
              >
                <span>{item.title}</span>
                <LuChevronDown
                  className={cn(
                    "h-4 w-4 sm:h-4.5 sm:w-4.5 shrink-0 text-slate-400 transition-transform duration-250",
                    isOpen && "rotate-180 text-blue-600",
                  )}
                />
              </button>

              <motion.div
                id={`faq-panel-${item.id}`}
                role="region"
                initial={false}
                animate={{
                  height: isOpen ? "auto" : 0,
                  opacity: isOpen ? 1 : 0,
                }}
                transition={{ duration: 0.25, ease: [0.04, 0.62, 0.23, 0.98] }}
                className="overflow-hidden px-4 sm:px-6"
              >
                <div className="pb-3.5 sm:pb-4.5 text-[11px] sm:text-sm text-slate-600 leading-relaxed">
                  {item.content}
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
