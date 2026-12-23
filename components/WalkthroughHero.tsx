"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  AnimatePresence,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/site-data";
import { HouseWalkthrough3D } from "@/components/HouseWalkthrough3D";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import type Lenis from "lenis";

interface RoomStation {
  id: "exterior" | "lounge" | "kitchen" | "suite";
  targetProgress: number;
  title: string;
  badge: string;
  summary: string;
  secondaryLabel?: string;
  secondaryTarget?: number;
  primaryLabel: string;
  primaryTarget: number;
  conceptHref?: string;
  conceptLabel?: string;
}

const STATIONS: readonly RoomStation[] = [
  {
    id: "exterior",
    targetProgress: 0.0,
    title: "Gruham Spaces & Design",
    badge: "Design. Build. Transform.",
    summary:
      "Architectural residential & commercial interiors — planned from 2D drawings and 3D visualisation through tailored execution.",
    primaryLabel: "Enter the house",
    primaryTarget: 0.34,
  },
  {
    id: "lounge",
    targetProgress: 0.34,
    title: "The lounge",
    badge: "Living · Design concept",
    summary:
      "Floor-to-ceiling black-mullioned glass, honey-cedar soffits, a wood-burning stove fireplace and deep bouclé seating shaped around the view.",
    primaryLabel: "Walk to the suite",
    primaryTarget: 1.0,
    secondaryLabel: "Go to the kitchen",
    secondaryTarget: 0.68,
    conceptHref: "/projects/living-room-transformation",
    conceptLabel: "View concept",
  },
  {
    id: "kitchen",
    targetProgress: 0.68,
    title: "The kitchen",
    badge: "Dining & Kitchen · Design concept",
    summary:
      "A solid oak dining table beneath a warm matte dome pendant, handleless obsidian joinery and a wide landscape window overlooking the ridge.",
    primaryLabel: "Walk to the suite",
    primaryTarget: 1.0,
    secondaryLabel: "Back to the lounge",
    secondaryTarget: 0.34,
    conceptHref: "/projects/modular-kitchen-transformation",
    conceptLabel: "View concept",
  },
  {
    id: "suite",
    targetProgress: 1.0,
    title: "The suite",
    badge: "Bedroom & Bath · Design concept",
    summary:
      "Smoked vertical timber panelling, twin glowing bedside lamps, a panoramic mountain picture window and a sculpted grey stone soaking bath.",
    primaryLabel: "Outside view",
    primaryTarget: 0.0,
    secondaryLabel: "Back to the kitchen",
    secondaryTarget: 0.68,
    conceptHref: "/contact",
    conceptLabel: "Enquire now",
  },
];

export function WalkthroughHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [progressValue, setProgressValue] = useState(0);
  const [stationIndex, setStationIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Cinema steadicam damping for fluid 3D camera movement through the house
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 26,
    mass: 0.55,
  });

  // Crisp exterior photo portal: holds at 1.00x at t=0, dissolves typography cleanly (0.01..0.06),
  // then pushes right toward the glowing stove glass window & hands off seamlessly into the 3D POV camera
  const heroTitleOpacity = useTransform(smoothProgress, [0.005, 0.055], [1, 0]);
  const exteriorLayerOpacity = useTransform(smoothProgress, [0.07, 0.16], [1, 0]);
  const exteriorScale = useTransform(smoothProgress, [0, 0.16], [1, 2.35]);

  useMotionValueEvent(smoothProgress, "change", (v) => {
    setProgressValue(v);
    if (v < 0.18) setStationIndex(0);
    else if (v < 0.51) setStationIndex(1);
    else if (v < 0.84) setStationIndex(2);
    else setStationIndex(3);
  });

  const flyToProgress = (targetProgress: number) => {
    const el = containerRef.current;
    if (!el) return;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = sectionTop + targetProgress * scrollable;

    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 2.2 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  if (shouldReduceMotion) {
    return (
      <section className="relative min-h-screen bg-[#131313] text-[#F5F5F5] flex items-end pb-14 pt-28 overflow-hidden">
        <Image
          src="/images/walkthrough/gruham-hero.jpg"
          alt="Gruham Spaces & Design architectural pavilion"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <h1 className="sr-only">Gruham Spaces &amp; Design</h1>
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full space-y-6">
          <div className="max-w-md rounded-2xl bg-[#131313]/65 backdrop-blur-xl border border-white/15 p-6 space-y-3">
            <p className="text-xs sm:text-sm text-white/85">
              Gruham Spaces &amp; Design — Residential &amp; commercial
              interiors crafted from clear 2D plans and 3D renders through
              execution.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/15 border border-white/25 text-white px-5 py-2.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-white/25 transition-colors"
            >
              Enquire now
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const active = STATIONS[stationIndex];

  return (
    <section
      ref={containerRef}
      aria-label="Interactive 3D architectural house walkthrough"
      className="relative h-[480vh] bg-[#131313] text-[#F5F5F5]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#131313]">
        <h1 className="sr-only">Gruham Spaces &amp; Design</h1>

        {/* Real-Time Three.js 3D PerspectiveCamera House POV */}
        <HouseWalkthrough3D progress={progressValue} />

        {/* High-Resolution 2560x1440 Exterior Establishing Portal ->无缝/Seamless Zoom into 3D Interior */}
        <motion.div
          style={{
            opacity: exteriorLayerOpacity,
            scale: exteriorScale,
            transformOrigin: "47% 58%",
          }}
          className="pointer-events-none absolute inset-0 z-10 will-change-transform"
          aria-hidden={progressValue > 0.16}
        >
          {/* Text-free crisp twin revealed beneath title fade during zoom-in */}
          <Image
            src="/images/walkthrough/exterior-house.jpg"
            alt=""
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Exact reference exterior hero with GRUHAM & spaces design at native 1.00x sharpness */}
          <motion.div
            style={{ opacity: heroTitleOpacity }}
            className="absolute inset-0"
          >
            <Image
              src="/images/walkthrough/gruham-hero.jpg"
              alt="Gruham Spaces & Design modern mountain pavilion"
              fill
              priority
              quality={95}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        </motion.div>

        {/* Bottom-left Frosted Glass Spec & Interactive Room Navigation Card */}
        <div className="absolute bottom-6 sm:bottom-8 left-4 sm:left-8 right-4 sm:right-auto z-20 max-w-md">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-2xl bg-[#131313]/48 backdrop-blur-2xl border border-white/20 p-5 sm:p-6 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] space-y-3"
            >
              <GlowingEffect
                blur={2}
                spread={26}
                proximity={48}
                inactiveZone={0.2}
                borderWidth={1.25}
                intensity={0.38}
                variant="gruham"
                glow
                disabled={false}
              />
              {active.id === "exterior" ? (
                <>
                  <div className="space-y-1.5 text-xs sm:text-[13px] text-white/90">
                    <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-1.5">
                      <span className="text-white/55">Studio:</span>
                      <span className="font-medium text-white text-right">
                        Gruham Spaces &amp; Design
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-1.5">
                      <span className="text-white/55">Scope:</span>
                      <span className="text-right">
                        Residential &amp; Commercial
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-1.5">
                      <span className="text-white/55">Process:</span>
                      <span className="text-right">
                        2D Plans · 3D Renders · Turnkey
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-white/55">Philosophy:</span>
                      <span className="text-[#E8D49E] text-right">
                        {BRAND.tagline}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      onClick={() => flyToProgress(active.primaryTarget)}
                      className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-md text-white px-4 py-2 text-[11px] tracking-[0.12em] font-medium transition-colors cursor-pointer"
                    >
                      {active.primaryLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-heading text-3xl sm:text-4xl text-white">
                      {active.title}
                    </h2>
                    <span className="text-[10px] tracking-[0.16em] uppercase text-[#E8D49E]/90">
                      {active.badge}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-white/85 leading-relaxed">
                    {active.summary}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      onClick={() => flyToProgress(active.primaryTarget)}
                      className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/14 hover:bg-white/25 border border-white/20 backdrop-blur-md text-white px-4 py-2 text-[11px] font-medium transition-colors cursor-pointer"
                    >
                      {active.primaryLabel}
                    </motion.button>

                    {active.secondaryLabel && active.secondaryTarget !== undefined && (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: "spring", stiffness: 360, damping: 24 }}
                        onClick={() => flyToProgress(active.secondaryTarget!)}
                        className="inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-white/8 hover:bg-white/20 border border-white/15 backdrop-blur-md text-white/90 px-4 py-2 text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        {active.secondaryLabel}
                      </motion.button>
                    )}

                    {active.conceptHref && (
                      <Link
                        href={active.conceptHref}
                        className="inline-flex items-center gap-1 text-[11px] tracking-[0.12em] uppercase text-white/75 hover:text-[#E8D49E] px-2 py-1.5 transition-colors"
                      >
                        {active.conceptLabel}
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
