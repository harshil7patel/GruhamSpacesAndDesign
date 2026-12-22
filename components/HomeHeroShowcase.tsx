"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/site-data";

const HERO_SPACES = [
  {
    id: "01",
    label: "The Lounge",
    headline: "Sculptural",
    italic: "calm",
    image: "/images/studio/hero-lounge.jpg",
    status: "Design concept",
    summary:
      "Floor-to-ceiling light, smoked oak panelling and a composed seating plan shaped around everyday living.",
    href: "/projects/living-room-transformation",
  },
  {
    id: "02",
    label: "The Kitchen",
    headline: "Monolithic",
    italic: "craft",
    image: "/images/studio/hero-kitchen.jpg",
    status: "Design concept",
    summary:
      "Honed travertine, handleless dark oak cabinetry and a continuous work triangle built for daily ease.",
    href: "/projects/modular-kitchen-transformation",
  },
  {
    id: "03",
    label: "The Suite",
    headline: "Restful",
    italic: "symmetry",
    image: "/images/studio/bedroom-sanctuary.jpg",
    status: "Design concept",
    summary:
      "Textured limewash, warm indirect cove lighting and quiet storage designed for stillness.",
    href: "/projects/master-bedroom-suite",
  },
  {
    id: "04",
    label: "The Atelier",
    headline: "Focused",
    italic: "presence",
    image: "/images/studio/commercial-atelier.jpg",
    status: "Design concept",
    summary:
      "Commercial reception and studio spaces tailored to brand clarity, acoustics and client comfort.",
    href: "/projects/office-reception-concept",
  },
];

export function HomeHeroShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const active = HERO_SPACES[activeIdx];

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SPACES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [shouldReduceMotion]);

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#0D0C0A] text-[#F5F4F0] flex flex-col justify-between pt-28 pb-10 sm:pb-14">
      {/* Background crossfade + subtle scale */}
      <AnimatePresence mode="sync">
        <motion.div
          key={active.id}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={active.image}
            alt={`${BRAND.name} — ${active.label}`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0C0A]/90 via-[#0D0C0A]/35 to-[#0D0C0A]/45" />
        </motion.div>
      </AnimatePresence>

      {/* Top oversized editorial display title (video-inspired) */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-6 sm:pt-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <AnimatePresence mode="wait">
            <motion.h1
              key={active.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-heading text-6xl sm:text-7xl lg:text-[7.5rem] leading-[0.9] tracking-tight text-[#F5F4F0]"
            >
              <span className="font-medium uppercase tracking-[-0.02em]">
                {active.headline}
              </span>{" "}
              <span className="italic font-normal text-[#C6A464]">
                {active.italic}
              </span>
            </motion.h1>
          </AnimatePresence>

          <p className="text-[11px] tracking-[0.24em] uppercase text-[#F5F4F0]/75 md:pb-3">
            {BRAND.name} · {BRAND.location}
          </p>
        </div>
      </div>

      {/* Bottom row: Glassmorphic room card (left) + Room switcher pills (right) */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mt-auto pt-12">
        {/* Bottom-left frosted dark card (matching reference video) */}
        <div className="w-full max-w-lg rounded-2xl bg-[#0D0C0A]/70 backdrop-blur-xl border border-[#F5F4F0]/15 p-6 sm:p-8 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-[#C6A464]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6A464]" />
              {active.status}
            </span>
            <span className="text-[11px] tracking-[0.2em] text-[#F5F4F0]/55">
              {active.id} / 04
            </span>
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl text-[#F5F4F0]">
            {active.label}
          </h2>
          <p className="text-sm text-[#F5F4F0]/80 leading-relaxed">
            {active.summary}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F0] text-[#0D0C0A] px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-[#C6A464] transition-colors"
            >
              Enquire
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={active.href}
              className="inline-flex items-center gap-2 rounded-full border border-[#F5F4F0]/30 text-[#F5F4F0] px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase hover:bg-[#F5F4F0]/10 transition-colors"
            >
              View Concept
            </Link>
          </div>
        </div>

        {/* Bottom-right room switcher */}
        <div
          role="tablist"
          aria-label="Signature space previews"
          className="flex flex-wrap items-center gap-2"
        >
          {HERO_SPACES.map((space, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={space.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIdx(idx)}
                className={`rounded-full px-4 py-2 text-[11px] tracking-[0.16em] uppercase transition-all ${
                  isSelected
                    ? "bg-[#C6A464] text-[#0D0C0A] font-semibold"
                    : "bg-[#0D0C0A]/60 backdrop-blur-md text-[#F5F4F0]/75 border border-[#F5F4F0]/20 hover:text-[#F5F4F0]"
                }`}
              >
                {space.id} {space.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
