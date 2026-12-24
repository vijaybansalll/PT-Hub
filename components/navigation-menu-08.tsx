"use client";

import { useEffect, useState } from "react";
import { Home, ShoppingBag, Heart, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { checkClientSession } from "@/app/utils/clientAuth";

export default function NavigationMenuMobile() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [hasOpenModal, setHasOpenModal] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let active = true;
    checkClientSession().then((authed) => {
      if (active) setIsAdmin(authed);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsVisible(true));
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const updateModalState = () => {
      const openDialog = document.querySelector(
        '[data-slot="dialog-content"], [role="dialog"]',
      );
      setHasOpenModal(Boolean(openDialog));
    };

    updateModalState();
    const observer = new MutationObserver(updateModalState);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        if (currentScrollY <= 24) {
          setIsVisible(true);
        } else if (Math.abs(currentScrollY - lastScrollY) > 10) {
          setIsVisible(currentScrollY < lastScrollY);
        }
        lastScrollY = Math.max(0, currentScrollY);
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    {
      title: "Home",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      title: "Catalog",
      href: "/products",
      icon: ShoppingBag,
      isActive: pathname === "/products" || pathname.startsWith("/products/"),
    },
    {
      title: "Saved",
      href: "/favorites",
      icon: Heart,
      isActive: pathname === "/favorites" || pathname.startsWith("/favorites/"),
    },
    ...(isAdmin
      ? [
          {
            title: "Admin",
            href: "/dashboard",
            icon: ShieldCheck,
            isActive:
              pathname === "/dashboard" || pathname.startsWith("/dashboard/"),
          },
        ]
      : []),
  ];

  return (
    <div
      style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      className="fixed inset-x-0 mx-auto w-[calc(100%-2rem)] max-w-[332px] z-40 md:hidden pointer-events-none"
    >
      <nav
        aria-label="Mobile navigation"
        className={cn(
          "relative flex items-center justify-between gap-1 rounded-full bg-white/92 backdrop-blur-xl border border-[#11161e]/10 p-1.5 shadow-[0_14px_38px_-10px_rgba(17,22,30,0.22),0_2px_8px_rgba(37,99,235,0.08)] transition-[translate,opacity] duration-320 ease-[cubic-bezier(0.22,1,0.36,1)]",
          !isVisible || hasOpenModal
            ? "translate-y-24 opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100 pointer-events-auto",
        )}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              aria-current={item.isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-1 min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 transition-colors duration-200 select-none active:scale-95",
                item.isActive
                  ? "text-white font-semibold"
                  : "text-[#525b68] hover:text-[#11161e]",
              )}
            >
              {item.isActive && (
                <motion.span
                  layoutId="mobile-nav-active"
                  transition={{
                    type: "spring",
                    stiffness: 430,
                    damping: 34,
                    mass: 0.85,
                  }}
                  className="absolute inset-0 rounded-full bg-[#2563eb] shadow-[0_4px_14px_-2px_rgba(37,99,235,0.45)]"
                />
              )}
              <Icon
                aria-hidden="true"
                className={cn(
                  "relative z-10 h-[17px] w-[17px] transition-transform duration-200",
                  item.isActive ? "stroke-[2.2]" : "stroke-[1.75]",
                )}
              />
              <span className="relative z-10 text-[10.5px] leading-tight tracking-[-0.01em]">
                {item.title}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
