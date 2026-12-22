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

interface WalkthroughRoom {
  id: string;
  title: string;
  status: string;
  description: string;
  image: string;
  href: string;
}

const ROOMS: WalkthroughRoom[] = [
  {
    id: "01",
    title: "The lounge",
    status: "Design concept",
    description:
      "Floor-to-ceiling glass framing natural light, warm smoked oak panelling and a composed seating plan shaped for everyday living.",
    image: "/images/studio/hero-lounge.jpg",
    href: "/projects/living-room-transformation",
  },
  {
    id: "02",
    title: "The kitchen",
    status: "Design concept",
    description:
      "A monolithic travertine island, handleless dark oak cabinetry and a continuous work triangle built for daily ease.",
    image: "/images/studio/hero-kitchen.jpg",
    href: "/projects/modular-kitchen-transformation",
  },
  {
    id: "03",
    title: "The suite",
    status: "Design concept",
    description:
      "Warm limewash walls, calm symmetry and soft indirect cove lighting designed for quiet rest.",
    image: "/images/studio/bedroom-sanctuary.jpg",
    href: "/projects/master-bedroom-suite",
  },
  {
    id: "04",
    title: "The wardrobe",
    status: "Design concept",
    description:
      "Fluted smoked glass shutters, dark walnut joinery and tailored internal organisation.",
    image: "/images/studio/wardrobe-atelier.jpg",
    href: "/projects/walk-in-wardrobe-concept",
  },
  {
    id: "05",
    title: "The atelier",
    status: "Design concept",
    description:
      "Commercial reception and studio spaces shaped around brand clarity, acoustics and client comfort.",
    image: "/images/studio/commercial-atelier.jpg",
    href: "/projects/office-reception-concept",
  },
];

export function WalkthroughHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [showOpeningTitle, setShowOpeningTitle] = useState(true);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.5,
  });

  // Opening title fades out as camera enters the space (0 -> 0.14)
  const openingOpacity = useTransform(smoothProgress, [0, 0.11], [1, 0]);
  const openingScale = useTransform(smoothProgress, [0, 0.14], [1, 1.12]);

  // Continuous horizontal camera pan across the 5 rooms (0% -> -80% of 500vw track)
  const trackX = useTransform(
    smoothProgress,
    [0.06, 0.24, 0.43, 0.62, 0.81, 0.96],
    ["0%", "-20%", "-40%", "-60%", "-80%", "-80%"]
  );

  // Subtle camera push-in zoom at the start and gentle breathing during pan
  const cameraScale = useTransform(
    smoothProgress,
    [0, 0.12, 0.5, 0.9, 1],
    [1.08, 1.0, 1.03, 1.0, 1.04]
  );

  useMotionValueEvent(smoothProgress, "change", (v) => {
    setShowOpeningTitle(v < 0.08);
    if (v < 0.18) setActiveIndex(0);
    else if (v < 0.37) setActiveIndex(1);
    else if (v < 0.56) setActiveIndex(2);
    else if (v < 0.75) setActiveIndex(3);
    else setActiveIndex(4);
  });

  if (shouldReduceMotion) {
    const first = ROOMS[0];
    return (
      <section className="relative min-h-screen bg-[#131313] text-[#F5F5F5] flex items-end pb-14 pt-28 overflow-hidden">
        <Image
          src={first.image}
          alt={first.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#131313]/85 via-[#131313]/30 to-[#131313]/35" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full space-y-6">
          <h1 className="font-heading text-6xl sm:text-8xl uppercase text-[#F5F5F5]">
            {BRAND.name}
          </h1>
          <div className="max-w-md rounded-2xl bg-[#131313]/75 backdrop-blur-md border border-white/15 p-6 space-y-3">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#a5b4fc]">
              {first.status} · {BRAND.location}
            </p>
            <h2 className="font-heading text-3xl text-white">{first.title}</h2>
            <p className="text-sm text-white/80">{first.description}</p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F5] text-[#131313] px-5 py-2.5 text-xs tracking-[0.16em] uppercase font-medium"
            >
              Enquire now
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const activeRoom = ROOMS[activeIndex];

  return (
    <section
      ref={containerRef}
      aria-label="Architectural interior walkthrough"
      className="relative h-[480vh] bg-[#131313] text-[#F5F5F5]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#131313]">
        {/* Continuous 5-room horizontal camera track */}
        <motion.div
          style={{ x: trackX, scale: cameraScale }}
          className="flex h-full w-[500vw] will-change-transform"
        >
          {ROOMS.map((room, idx) => (
            <div key={room.id} className="relative h-full w-screen shrink-0 overflow-hidden">
              <Image
                src={room.image}
                alt={`${BRAND.name} — ${room.title}`}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
              {/* Subtle vignette + dark architectural scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#131313]/85 via-[#131313]/20 to-[#131313]/35" />
              {/* Soft architectural pillar divider between rooms like wall edge in video */}
              {idx > 0 && (
                <div className="absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-[#131313] to-transparent pointer-events-none" />
              )}
            </div>
          ))}
        </motion.div>

        {/* Opening Title Overlay (matches "HALF light" hero moment in video) */}
        <motion.div
          style={{ opacity: openingOpacity, scale: openingScale }}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-center px-6 sm:px-12 max-w-7xl mx-auto"
        >
          <div className="space-y-2 pt-10">
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#F5F5F5]/75">
              {BRAND.tagline} · {BRAND.location}
            </p>
            <h1 className="font-heading text-[18vw] sm:text-[13vw] lg:text-[11rem] leading-[0.86] uppercase text-[#F5F5F5] tracking-[0.01em] drop-shadow-2xl">
              GRUHAM
            </h1>
            <p className="font-heading text-3xl sm:text-5xl text-[#F5F5F5]/90 tracking-[0.06em]">
              SPACES &amp; DESIGN
            </p>
          </div>
        </motion.div>

        {/* Bottom-left frosted room card (exact video storytelling card) */}
        <div className="absolute bottom-6 sm:bottom-10 left-4 sm:left-10 right-4 sm:right-auto z-20 max-w-md">
          <AnimatePresence mode="wait">
            {!showOpeningTitle && (
              <motion.div
                key={activeRoom.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl bg-[#131313]/72 backdrop-blur-xl border border-white/15 p-6 sm:p-7 shadow-2xl space-y-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#a5b4fc] font-medium">
                    {activeRoom.status}
                  </span>
                  <span className="text-[11px] tracking-[0.2em] text-white/55">
                    {activeRoom.id} / 05
                  </span>
                </div>

                <h2 className="font-heading text-3xl sm:text-4xl text-white">
                  {activeRoom.title}
                </h2>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  {activeRoom.description}
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F5] text-[#131313] px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1] hover:text-white transition-colors"
                  >
                    Enquire now
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={activeRoom.href}
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 text-white px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase hover:bg-white/10 transition-colors"
                  >
                    View concept
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
