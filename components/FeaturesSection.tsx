import StaggerTitle from "@/components/StaggerTitle";
import MotionReveal from "@/components/MotionReveal";

const PROMISES = [
  {
    title: "Real video previews",
    description:
      "Every dress, ornament, and home tool is filmed in daylight before it reaches the catalog.",
    detail: "WebM lookbooks",
  },
  {
    title: "Checked before dispatch",
    description:
      "We inspect stitching, stone settings, clasps, and latches personally at the Barnala counter.",
    detail: "Hand-inspected",
  },
  {
    title: "Honest pricing & value",
    description:
      "Clear prices listed up front in INR with no surprise cart fees or hidden handling charges.",
    detail: "No hidden fees",
  },
  {
    title: "Direct WhatsApp care",
    description:
      "Ask a real person for measurements, color comparisons, or an extra clip before confirming.",
    detail: "UPI & bank transfer",
  },
];

export default function FeaturesSection() {
  return (
    <section
      aria-label="Why shop with PT Hub"
      className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] pt-12 sm:pt-20 pb-16 sm:pb-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-4">
          <StaggerTitle
            text="Built around seeing before buying."
            className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.03em] text-[#11161e] lg:sticky lg:top-28"
          />
        </div>

        <ul className="lg:col-span-8 border-t border-[var(--c-line)] divide-y divide-[var(--c-line)]">
          {PROMISES.map((item, idx) => (
            <MotionReveal
              as="li"
              key={item.title}
              delay={idx * 0.05}
              className="group grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 py-6 sm:py-8 transition-colors duration-200 hover:bg-[#efede6]/70 sm:px-3 -mx-0 sm:-mx-3"
            >
              <h3 className="sm:col-span-4 font-display text-xl sm:text-2xl leading-tight tracking-[-0.02em] text-[#11161e] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">
                {item.title}
              </h3>
              <p className="sm:col-span-6 text-sm sm:text-base text-[var(--c-muted)] leading-relaxed">
                {item.description}
              </p>
              <span className="sm:col-span-2 sm:text-right text-xs font-medium text-[#2563eb] self-center">
                {item.detail}
              </span>
            </MotionReveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
