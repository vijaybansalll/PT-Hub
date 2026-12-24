"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/app/utils/cn";

interface StaggerTitleProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export default function StaggerTitle({
  text,
  as = "h2",
  className,
  delay = 0,
  immediate = false,
}: StaggerTitleProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const words = text.trim().split(/\s+/);
  const Tag = as;

  if (reducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag aria-label={text} className={cn(className)}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em] mr-[0.26em] last:mr-0"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "108%", opacity: 0 }}
            {...(immediate
              ? { animate: { y: "0%", opacity: 1 } }
              : {
                  whileInView: { y: "0%", opacity: 1 },
                  viewport: { once: true, amount: "some" },
                })}
            transition={{
              duration: 0.78,
              delay: delay + index * 0.045,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
