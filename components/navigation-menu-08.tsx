"use client";

import { useEffect, useState } from "react";
import { Home, ShoppingBag, Heart, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

export default function NavigationMenuMobile() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [hasOpenModal, setHasOpenModal] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  // Check Admin authentication
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = await res.json();
          setIsAdmin(!!data.authenticated);
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("Failed to check auth status in mobile nav:", err);
      }
    }
    checkAuth();
  }, [pathname]);

  // Keep visible on route change
  useEffect(() => {
    setIsVisible(true);
  }, [pathname]);

  // Hide mobile navbar when any modal, popup, or dialog is open
  useEffect(() => {
    const updateModalState = () => {
      const openDialog = document.querySelector(
        '[data-slot="dialog-content"], [role="dialog"], [data-slot="dialog-overlay"]',
      );
      setHasOpenModal(!!openDialog);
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

  // Scroll listener: hide on scroll down, show on scroll up
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          // Always visible near top of page
          if (currentScrollY <= 20) {
            setIsVisible(true);
          } else if (Math.abs(currentScrollY - lastScrollY) > 8) {
            // Scrolling down -> hide navbar; Scrolling up -> reveal navbar
            if (currentScrollY > lastScrollY) {
              setIsVisible(false);
            } else {
              setIsVisible(true);
            }
          }

          lastScrollY = Math.max(0, currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const baseItems = [
    {
      title: "Home",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      title: "Products",
      href: "/products",
      icon: ShoppingBag,
      isActive: pathname === "/products" || pathname.startsWith("/products/"),
    },
    {
      title: "Favourites",
      href: "/favorites",
      icon: Heart,
      isActive: pathname === "/favorites" || pathname.startsWith("/favorites/"),
    },
  ];

  const adminItem = {
    title: "Admin",
    href: "/dashboard",
    icon: ShieldCheck,
    isActive: pathname === "/dashboard" || pathname.startsWith("/dashboard/"),
  };

  const navItems = isAdmin ? [...baseItems, adminItem] : baseItems;

  return (
    <div className="fixed bottom-3.5 inset-x-0 mx-auto w-[calc(100%-2rem)] max-w-sm z-30 md:hidden pointer-events-none">
      <nav
        aria-label="Mobile Navigation"
        className={cn(
          "relative flex items-center justify-between rounded-full bg-white/85 dark:bg-neutral-900/85 backdrop-blur-xl border border-neutral-200/70 dark:border-neutral-800/80 shadow-[0_8px_32px_rgba(0,0,0,0.12)] px-2 py-1.5 transition-all duration-300 ease-out",
          !isVisible || hasOpenModal
            ? "translate-y-24 opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100 pointer-events-auto",
        )}>
        <NavigationMenu className="w-full max-w-full">
          <NavigationMenuList className="flex w-full items-center justify-around gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavigationMenuItem
                  key={item.title}
                  className="flex-1 flex justify-center">
                  <NavigationMenuLink
                    active={item.isActive}
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "group relative flex h-auto w-full max-w-[76px] flex-col items-center justify-center rounded-full py-1.5 px-2 transition-all duration-200 cursor-pointer select-none",
                      item.isActive
                        ? "text-blue-600 font-bold bg-blue-50/80 dark:bg-blue-950/50 shadow-2xs"
                        : "text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100/60 dark:text-neutral-400 dark:hover:text-neutral-200",
                    )}
                    render={<Link href={item.href} />}>
                    <Icon
                      className={cn(
                        "size-4.5 mb-0 transition-all duration-200",
                        item.isActive
                          ? "text-blue-600 scale-110 stroke-[2.3]"
                          : "text-neutral-500 stroke-[1.8] group-hover:scale-105",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[10px] tracking-tight leading-tight transition-colors",
                        item.isActive
                          ? "font-bold text-blue-600"
                          : "font-medium text-neutral-500",
                      )}>
                      {item.title}
                    </span>
                    {/* {item.isActive && (
                      <span className="absolute -bottom-0.5 size-1 rounded-full bg-blue-600" />
                    )} */}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>
      </nav>
    </div>
  );
}
