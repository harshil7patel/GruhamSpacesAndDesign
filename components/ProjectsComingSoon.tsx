import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/site-data";

export function ProjectsComingSoon() {
  return (
    <div className="relative min-h-[100svh] flex items-center justify-center px-6 py-24 overflow-hidden bg-[#131313]">
      {/* Home page architectural background + frosted glass atmosphere */}
      <Image
        src="/images/studio/hero-lounge.jpg"
        alt={`${BRAND.name} — Interior design studio`}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center scale-105"
      />
      <div className="absolute inset-0 bg-[#0B162C]/55 backdrop-blur-md" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(99, 102, 241, 0.22) 0%, rgba(19, 19, 19, 0.72) 72%)",
        }}
      />

      <div className="relative z-10 max-w-2xl w-full bg-[#131313]/55 backdrop-blur-2xl rounded-3xl p-8 sm:p-14 border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.45)] text-center space-y-6 text-[#F5F5F5]">
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#a5b4fc] font-semibold">
          {BRAND.name} · {BRAND.location}
        </p>

        <h1 className="font-heading text-6xl sm:text-7xl lg:text-8xl uppercase text-white leading-[0.95]">
          Coming Soon
        </h1>

        <p className="text-sm sm:text-base text-white/80 max-w-md mx-auto leading-relaxed">
          Our curated project showcase is currently being prepared. In the
          meantime, reach out to discuss your residential or commercial space
          directly with our studio.
        </p>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/10 backdrop-blur-xl border border-white/25 text-white px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back Home
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-[#F5F5F5] text-[#131313] px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1] hover:text-white transition-colors"
          >
            Enquire Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
