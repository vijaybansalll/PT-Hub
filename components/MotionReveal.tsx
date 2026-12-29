"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  y?: number;
  duration?: number;
  as?: "div" | "li" | "p" | "article";
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function MotionReveal({
  children,
  className,
  delay = 0,
  immediate = false,
  y = 28,
  duration = 0.72,
  as = "div",
}: MotionRevealProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const MotionTag = motion[as];

  if (reducedMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : {
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: "some" },
          })}
      transition={{ duration, delay, ease: EASE_OUT }}
    >
      {children}
    </MotionTag>
  );
}
