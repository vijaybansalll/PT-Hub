"use client";

import { useEffect, useState } from "react";
import { Home, ShoppingBag, Heart, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { checkClientSession } from "@/app/utils/clientAuth";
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
        '[data-slot="dialog-content"], [role="dialog"], [data-slot="dialog-overlay"]',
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
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          if (currentScrollY <= 20) {
            setIsVisible(true);
          } else if (Math.abs(currentScrollY - lastScrollY) > 8) {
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
      title: "Shop",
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
  ];

  const adminItem = {
    title: "Admin",
    href: "/dashboard",
    icon: ShieldCheck,
    isActive: pathname === "/dashboard" || pathname.startsWith("/dashboard/"),
  };

  const navItems = isAdmin ? [...baseItems, adminItem] : baseItems;

  return (
    <div className="fixed bottom-2.5 inset-x-0 mx-auto w-[calc(100%-1.5rem)] max-w-xs z-40 md:hidden pointer-events-none">
      <nav
        aria-label="Mobile Navigation"
        className={cn(
          "relative flex items-center justify-between rounded-full bg-white/92 backdrop-blur-xl border border-blue-200/70 shadow-[0_10px_28px_rgba(37,99,235,0.14)] px-1.5 py-1 transition-all duration-300 ease-out",
          !isVisible || hasOpenModal
            ? "translate-y-24 opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100 pointer-events-auto",
        )}
      >
        <NavigationMenu className="w-full max-w-full">
          <NavigationMenuList className="flex w-full items-center justify-around gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavigationMenuItem
                  key={item.title}
                  className="flex-1 flex justify-center"
                >
                  <NavigationMenuLink
                    active={item.isActive}
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "group relative flex h-auto w-full max-w-[78px] flex-col items-center justify-center rounded-full py-1.5 px-2 transition-all duration-200 cursor-pointer select-none",
                      item.isActive
                        ? "text-blue-700 font-bold bg-blue-50/90 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900 hover:bg-blue-50/50",
                    )}
                    render={<Link href={item.href} />}
                  >
                    <Icon
                      className={cn(
                        "size-4.5 mb-0 transition-all duration-200",
                        item.isActive
                          ? "text-blue-700 scale-110 stroke-[2.3]"
                          : "text-slate-500 stroke-[1.8] group-hover:scale-105",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[10px] tracking-tight leading-tight transition-colors",
                        item.isActive
                          ? "font-bold text-blue-700"
                          : "font-medium text-slate-500",
                      )}
                    >
                      {item.title}
                    </span>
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
