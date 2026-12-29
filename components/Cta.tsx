import Image from "next/image";
import { LuArrowRight, LuPhone, LuMessageCircle } from "react-icons/lu";
import StaggerTitle from "@/components/StaggerTitle";

interface CtaProps {
  title?: string;
  description?: string;
}

export default function Cta({
  title = "Looking for a specific piece or extra clip?",
  description = "Message our Barnala counter directly on WhatsApp for sizing help, close-up videos, and first notice when new arrivals land.",
}: CtaProps) {
  const phone = process.env.CONTACT_PHONE || "+91 78890 28597";
  const whatsapp = process.env.CONTACT_WHATSAPP || "917889028597";
  const cleanPhone = phone.replace(/\s+/g, "");

  return (
    <section
      aria-label="Direct WhatsApp concierge"
      className="relative w-full overflow-hidden bg-[#11161e] text-[#f6f5f1]"
    >
      <Image
        src="/assets/images/bg-dresses.jpg"
        alt="PT Hub sunlit showroom with pastel and ivory dresses"
        fill
        quality={82}
        sizes="100vw"
        className="object-cover object-center opacity-85"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#11161e]/88 via-[#11161e]/64 to-[#11161e]/42" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-[var(--gutter)] py-20 sm:py-28 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <StaggerTitle
              text={title}
              className="font-display text-[clamp(2.15rem,4.6vw,4.1rem)] leading-[0.98] tracking-[-0.03em] text-[#f6f5f1]"
            />
            <p className="mt-5 max-w-xl text-base sm:text-lg text-[#f6f5f1]/80 leading-relaxed font-light">
              {description}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3.5">
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-flood inline-flex items-center gap-2.5 rounded-sm bg-[#f6f5f1] text-[#11161e] px-6 py-3.5 sm:px-7 sm:py-4 text-sm font-semibold [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
            >
              <LuMessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
              <LuArrowRight className="btn-arrow h-4 w-4" />
            </a>

            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 rounded-sm border border-white/30 px-6 py-3.5 sm:px-7 sm:py-4 text-sm font-medium text-[#f6f5f1] hover:bg-white/10 transition-colors"
            >
              <LuPhone className="h-4 w-4" />
              <span>{phone}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
