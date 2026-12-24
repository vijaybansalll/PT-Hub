"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuPhone, LuMessageCircle, LuX } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import { cn } from "@/app/utils/cn";

export default function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);

  const phone = process.env.CONTACT_PHONE || "+91 78890 28597";
  const whatsapp = process.env.CONTACT_WHATSAPP || "917889028597";

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div
        style={{ bottom: "max(5.5rem, calc(env(safe-area-inset-bottom) + 4.75rem))" }}
        className="fixed md:!bottom-6 right-4 sm:right-6 z-45 flex flex-col items-end gap-2.5 select-none"
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="contact-panel"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1, pointerEvents: "auto" }}
              exit={{ opacity: 0, y: 10, scale: 0.96, pointerEvents: "none" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col bg-white p-2 rounded-md border border-[#11161e]/15 shadow-2xl w-60 origin-bottom-right"
            >
              <p className="text-xs font-semibold text-[var(--c-muted)] px-2.5 py-1.5 border-b border-[var(--c-line)] mb-1">
                Barnala Counter
              </p>

              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-3 p-2.5 rounded-sm hover:bg-[#efede6] text-[#11161e] transition-colors"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#11161e] text-[#f6f5f1]">
                  <LuPhone className="h-4 w-4" />
                </span>
                <span className="flex flex-col">
                  <span className="text-xs font-semibold leading-tight">
                    Call counter
                  </span>
                  <span className="text-xs text-[var(--c-muted)] mt-0.5 tabular-nums">
                    {phone}
                  </span>
                </span>
              </a>

              <a
                href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-2.5 rounded-sm hover:bg-[#eff6ff] text-[#11161e] transition-colors"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#2563eb] text-white">
                  <FaWhatsapp className="h-4.5 w-4.5" />
                </span>
                <span className="flex flex-col">
                  <span className="text-xs font-semibold leading-tight">
                    WhatsApp concierge
                  </span>
                  <span className="text-xs text-[var(--c-muted)] mt-0.5">
                    Sizing &amp; extra clips
                  </span>
                </span>
              </a>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interruptible stacked icon crossfade (no mode="wait" delay) */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Contact options"
          aria-expanded={isOpen}
          className={cn(
            "relative flex h-12 w-12 items-center justify-center rounded-sm border shadow-lg cursor-pointer transition-colors duration-250 active:scale-95",
            isOpen
              ? "bg-[#f6f5f1] text-[#11161e] border-[#11161e]/25"
              : "bg-[#11161e] text-[#f6f5f1] border-[#11161e] hover:bg-[#2563eb] hover:border-[#2563eb]",
          )}
        >
          <LuX
            className={cn(
              "absolute h-5 w-5 transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isOpen
                ? "opacity-100 rotate-0 scale-100"
                : "opacity-0 -rotate-45 scale-75 pointer-events-none",
            )}
          />
          <LuMessageCircle
            className={cn(
              "absolute h-5 w-5 transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isOpen
                ? "opacity-0 rotate-45 scale-75 pointer-events-none"
                : "opacity-100 rotate-0 scale-100",
            )}
          />
        </button>
      </div>
    </>
  );
}
