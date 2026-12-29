import { LuPlay, LuMessageCircle, LuPackageCheck } from "react-icons/lu";
import StaggerTitle from "@/components/StaggerTitle";
import MotionReveal from "@/components/MotionReveal";

const STEPS = [
  {
    step: "01",
    title: "Watch the real clip",
    description:
      "Open any listing to play its natural-light video. Check color, drape, weight, and finish before you decide.",
    icon: LuPlay,
  },
  {
    step: "02",
    title: "Confirm on WhatsApp",
    description:
      "Tap Order via WhatsApp to send a pre-filled message with the item name and price. Ask for sizing or extra close-ups right away.",
    icon: LuMessageCircle,
  },
  {
    step: "03",
    title: "Pay via UPI or bank transfer",
    description:
      "We verify availability personally and share dispatch updates once your UPI or bank transfer is confirmed.",
    icon: LuPackageCheck,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-label="How ordering works"
      className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] py-16 sm:py-24 lg:py-28 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pb-10 sm:pb-14 border-b border-[var(--c-line)] items-end">
        <div className="lg:col-span-7">
          <StaggerTitle
            text="From clip to doorstep in three steps."
            className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.0] tracking-[-0.03em] text-[#11161e]"
          />
        </div>
        <div className="lg:col-span-5 lg:text-right">
          <p className="text-sm sm:text-base text-[var(--c-muted)] max-w-md lg:ml-auto leading-relaxed">
            No checkout guesswork or automated bots. Every order goes straight
            to our counter in Barnala.
          </p>
        </div>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--c-line)] border-b border-[var(--c-line)]">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <MotionReveal
              as="li"
              key={item.step}
              delay={idx * 0.08}
              className="py-8 sm:py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl sm:text-5xl leading-none tracking-[-0.04em] text-[#2563eb] tabular-nums">
                  {item.step}
                </span>
                <Icon
                  className="h-5 w-5 text-[#11161e]/60"
                  aria-hidden="true"
                />
              </div>

              <div>
                <h3 className="font-display text-2xl leading-tight tracking-[-0.02em] text-[#11161e]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-[var(--c-muted)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </MotionReveal>
          );
        })}
      </ol>
    </section>
  );
}
