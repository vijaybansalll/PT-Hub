"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuPhone, LuMessageCircle, LuX } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import { cn } from "@/app/utils/cn";

export default function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);

  const demoCallNumber = process.env.CONTACT_PHONE || "+91 78890 28597";
  const demoWhatsAppNumber = process.env.CONTACT_WHATSAPP || "917889028597";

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
      <div className="fixed bottom-5 md:bottom-6 right-4 sm:right-6 z-45 flex flex-col items-end gap-2.5 sm:gap-3 font-sans select-none">
      {/* Expandable Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col gap-1 bg-white p-2 sm:p-2.5 rounded-2xl border border-slate-200 shadow-2xl w-56 sm:w-64 origin-bottom-right"
          >
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 px-2 py-1">
              Contact Us
            </span>

            {/* Call Option */}
            <a
              href={`tel:${demoCallNumber.replace(/\s+/g, "")}`}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-blue-50/70 text-slate-800 transition-colors cursor-pointer group"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
                <LuPhone className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900 leading-tight group-hover:text-blue-700 transition-colors">
                  Call Support
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">
                  {demoCallNumber}
                </span>
              </div>
            </a>

            <div className="border-t border-slate-100 my-0.5" />

            {/* WhatsApp Option */}
            <a
              href={`https://wa.me/${demoWhatsAppNumber.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-emerald-50/70 text-slate-800 transition-colors cursor-pointer group"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                <FaWhatsapp className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900 leading-tight group-hover:text-emerald-700 transition-colors">
                  WhatsApp Us
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">
                  {demoCallNumber}
                </span>
              </div>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Contact options"
        aria-expanded={isOpen}
        className={cn(
          "flex h-10.5 w-10.5 sm:h-12 sm:w-12 items-center justify-center rounded-full text-white shadow-lg cursor-pointer transition-all duration-300 active:scale-95 border",
          isOpen
            ? "bg-slate-900 hover:bg-slate-800 border-slate-900 shadow-slate-900/20"
            : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border-blue-500/30 shadow-blue-600/30 hover:scale-110",
        )}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 45, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <LuX className="h-5 w-5" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -45, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-0.5"
            >
              <LuMessageCircle className="h-5 w-5" />
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </div>
    </>
  );
}
