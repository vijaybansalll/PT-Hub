import {
  LuSparkles,
  LuShieldCheck,
  LuGem,
  LuHeartHandshake,
  LuAward,
} from "react-icons/lu";
import { cn } from "@/app/utils/cn";

const BOUTIQUE_FEATURES = [
  {
    number: "01",
    title: "Real Video Previews",
    description:
      "Watch natural-light clips of every dress, jewel, and gadget before you order.",
    tag: "HD Lookbooks",
    icon: LuSparkles,
    iconBgClass: "from-blue-600 to-indigo-600 ring-blue-50",
    tagClass: "bg-blue-50 text-blue-700 border-blue-200/70",
    glowClass: "from-blue-500/8 to-transparent",
  },
  {
    number: "02",
    title: "Handpicked Quality",
    description:
      "Every Chinese import, artificial ornament, and fabric piece is inspected before dispatch.",
    tag: "Quality Checked",
    icon: LuShieldCheck,
    iconBgClass: "from-indigo-600 to-blue-700 ring-indigo-50",
    tagClass: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
    glowClass: "from-indigo-500/8 to-transparent",
  },
  {
    number: "03",
    title: "Boutique Aesthetics",
    description:
      "Modern silhouettes and radiant finishes curated for daily elegance and celebrations.",
    tag: "Curated Styles",
    icon: LuGem,
    iconBgClass: "from-sky-500 to-blue-600 ring-sky-50",
    tagClass: "bg-sky-50 text-sky-700 border-sky-200/70",
    glowClass: "from-sky-500/8 to-transparent",
  },
  {
    number: "04",
    title: "Personal WhatsApp Care",
    description:
      "Ask for sizing, styling tips, or extra clips directly in chat—UPI & COD ready.",
    tag: "Direct Support",
    icon: LuHeartHandshake,
    iconBgClass: "from-cyan-600 to-blue-600 ring-cyan-50",
    tagClass: "bg-cyan-50 text-cyan-800 border-cyan-200/70",
    glowClass: "from-cyan-500/8 to-transparent",
  },
];

export default function FeaturesSection() {
  return (
    <section className="mt-10 sm:mt-16 md:mt-20 pt-8 sm:pt-12 border-t border-slate-200/80">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-5 sm:mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-blue-700 border border-blue-200/80 mb-2">
            <LuAward className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600" />
            <span>Why Shop With PT Hub</span>
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Crafted for{" "}
            <span className="italic font-semibold text-blue-600">
              Confidence
            </span>
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md">
          Thoughtful curation, transparent video previews, and friendly ordering
          at every step.
        </p>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {BOUTIQUE_FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/85 bg-white p-3.5 sm:p-5 shadow-2xs hover:border-blue-300 hover:shadow-lg hover:shadow-blue-950/8 transition-all duration-300"
            >
              {/* Subtle top-right blue tint glow */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80 transition-opacity group-hover:opacity-100",
                  feature.glowClass,
                )}
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={cn(
                      "flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ring-4 transition-transform duration-300 group-hover:scale-105",
                      feature.iconBgClass,
                    )}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <span className="font-mono text-[10px] sm:text-xs font-bold text-blue-600/50">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-3 sm:mt-4 text-xs sm:text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                  {feature.title}
                </h3>
                <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>

              <div className="relative z-10 mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-semibold",
                    feature.tagClass,
                  )}
                >
                  {feature.tag}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
