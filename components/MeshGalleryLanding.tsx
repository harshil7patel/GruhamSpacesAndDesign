"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { ProjectItem } from "@/lib/site-data";
import { SpatialTerrainCanvas } from "@/components/SpatialTerrainCanvas";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";

interface MeshGalleryLandingProps {
  projects: ProjectItem[];
  tagline: string;
}

interface InteriorChapter {
  id: string;
  code: string;
  category: string;
  title: string;
  materials: string;
  description: string;
  image: string;
  slug: string;
}

const CHAPTERS: readonly InteriorChapter[] = [
  {
    id: "living",
    code: "01",
    category: "Living Architecture",
    title: "Double-Height Living Pavilion",
    materials: "Smoked Oak Slats · Vein-Cut Travertine · Bouclé Seating",
    description:
      "Expansive vertical timber rhythm anchored by a monolithic stone hearth, composed seating zones and calibrated twilight cove lighting.",
    image: "/images/showcase/penthouse-living.jpg",
    slug: "living-room-transformation",
  },
  {
    id: "kitchen",
    code: "02",
    category: "Culinary & Dining",
    title: "Monolithic Travertine Kitchen",
    materials: "Honed Travertine Island · Smoked Walnut · Brushed Bronze",
    description:
      "Handleless architectural joinery paired with a solid waterfall stone island and warm concealed linear under-cabinet illumination.",
    image: "/images/showcase/sculptural-kitchen.jpg",
    slug: "modular-kitchen-transformation",
  },
  {
    id: "suite",
    code: "03",
    category: "Private Sanctuary",
    title: "Fluted Walnut Master Suite",
    materials: "Limewash Plaster · Vertical Walnut · Natural Linen",
    description:
      "Calm nocturnal proportions sculpted with full-height fluted timber panelling, soft filtered daylight and warm bedside ceramics.",
    image: "/images/showcase/sanctuary-suite.jpg",
    slug: "master-bedroom-suite",
  },
  {
    id: "foyer",
    code: "04",
    category: "Spatial Threshold",
    title: "Cantilevered Gallery Foyer",
    materials: "Solid White Oak · Venetian Plaster · Bronze Pivot Glass",
    description:
      "Quiet arrival sequence with floating timber treads, floor-wash light grazing textured plaster and framed courtyard greenery.",
    image: "/images/showcase/gallery-foyer.jpg",
    slug: "office-reception-concept",
  },
];

const PARALLAX_TILES_TOP = [
  {
    title: "Double-Height Living",
    tag: "Residential",
    image: "/images/showcase/penthouse-living.jpg",
    slug: "living-room-transformation",
  },
  {
    title: "Travertine Kitchen",
    tag: "Modular Joinery",
    image: "/images/showcase/sculptural-kitchen.jpg",
    slug: "modular-kitchen-transformation",
  },
  {
    title: "Gallery Threshold",
    tag: "Circulation",
    image: "/images/showcase/gallery-foyer.jpg",
    slug: "office-reception-concept",
  },
  {
    title: "Wardrobe Atelier",
    tag: "Bespoke Storage",
    image: "/images/studio/wardrobe-atelier.jpg",
    slug: "walk-in-wardrobe-concept",
  },
];

const PARALLAX_TILES_BOTTOM = [
  {
    title: "Master Sanctuary",
    tag: "Bedroom Suite",
    image: "/images/showcase/sanctuary-suite.jpg",
    slug: "master-bedroom-suite",
  },
  {
    title: "Contemporary Lounge",
    tag: "Living Concept",
    image: "/images/studio/living-warm-real.jpg",
    slug: "warm-contemporary-living",
  },
  {
    title: "Studio Atelier",
    tag: "Commercial",
    image: "/images/studio/commercial-atelier.jpg",
    slug: "office-reception-concept",
  },
  {
    title: "Architectural Media",
    tag: "Feature Wall",
    image: "/images/studio/tv-architectural.jpg",
    slug: "floating-tv-console-concept",
  },
];

export function MeshGalleryLanding({
  projects,
  tagline,
}: MeshGalleryLandingProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [scrollVal, setScrollVal] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 26,
    mass: 0.45,
  });

  useMotionValueEvent(smoothProgress, "change", (v) => {
    setScrollVal(v);
  });

  // Smooth scroll-driven counter-motion for parallax tiles & hero window
  const heroMediaScale = useTransform(smoothProgress, [0, 0.28], [1, 1.06]);
  const heroMediaY = useTransform(smoothProgress, [0, 0.3], [0, -28]);
  const rowOneX = useTransform(smoothProgress, [0.12, 0.72], ["4%", "-14%"]);
  const rowTwoX = useTransform(smoothProgress, [0.12, 0.72], ["-12%", "6%"]);

  const activeChapter = CHAPTERS[activeChapterIdx] ?? CHAPTERS[0];

  const resolveProjectHref = (preferredSlug: string) => {
    const exact = projects.find((p) => p.slug === preferredSlug);
    if (exact) return `/projects/${exact.slug}`;
    return projects[0] ? `/projects/${projects[0].slug}` : "/projects";
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Gruham Spatial Interior Architecture Showcase"
      className="relative bg-[#07090E] text-[#F5F5F5] overflow-x-clip"
    >
      {/* Continuous WebGL Scroll-Driven Topographic Valley Behind Everything */}
      <div className="sticky top-0 h-[100svh] w-full pointer-events-none">
        <SpatialTerrainCanvas scrollProgress={scrollVal} />
        {/* Crisp radial atmospheric vignette for deep editorial contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 18%, rgba(99, 102, 241, 0.14) 0%, transparent 48%), radial-gradient(circle at 82% 76%, rgba(198, 164, 100, 0.10) 0%, transparent 45%), linear-gradient(180deg, rgba(7,9,14,0.35) 0%, rgba(7,9,14,0.68) 100%)",
          }}
        />
      </div>

      {/* Foreground Narrative Overlays (pull back over the full-height sticky WebGL valley) */}
      <div className="relative z-10 -mt-[100svh]">
        {/* ===== ACT I: HERO OPENING HORIZON ===== */}
        <div className="min-h-[100svh] flex flex-col justify-between max-w-7xl mx-auto px-6 pt-28 sm:pt-32 pb-16 gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8 space-y-5"
            >
              <div className="inline-flex items-center gap-2.5 rounded-t-xl rounded-b-md bg-white/[0.06] backdrop-blur-xl border border-white/15 px-4 py-2 text-[10px] font-mono tracking-[0.22em] uppercase text-[#E8D49E]">
                <Sparkles className="w-3.5 h-3.5 text-[#6366F1]" />
                <span>Gruham Spaces &amp; Design · {tagline}</span>
              </div>

              <h1 className="font-heading text-6xl sm:text-8xl lg:text-[7.25rem] leading-[0.88] tracking-tight text-white">
                The State
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F5] via-[#E8D49E] to-[#A5B4FC]">
                  of Living Space.
                </span>
              </h1>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4 space-y-5"
            >
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Thoughtful residential and commercial interior architecture—crafted
                from measured 2D drawings and photorealistic 3D concepts to turnkey
                completion.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-[#6366F1] hover:bg-[#4F46E5] border border-white/20 text-white px-6 py-3.5 text-xs tracking-[0.16em] uppercase font-medium transition-colors shadow-[0_12px_32px_rgba(99,102,241,0.35)]"
                >
                  Explore Gallery
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/10 hover:bg-[#6366F1]/85 border border-white/20 backdrop-blur-xl text-white px-6 py-3.5 text-xs tracking-[0.16em] uppercase font-medium transition-colors"
                >
                  Start a Project
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Primary Glass Feature Portal */}
          <motion.div
            style={
              reducedMotion
                ? undefined
                : { scale: heroMediaScale, y: heroMediaY }
            }
            className="will-change-transform"
          >
            <FloatingGlassBox
              tone="dark"
              intensity={0.7}
              hoverLift={false}
              className="p-2 sm:p-2.5"
            >
              <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden rounded-[18px] bg-[#0D0E12]">
                <Image
                  src="/images/showcase/penthouse-living.jpg"
                  alt="Double-height architectural living pavilion by Gruham Spaces & Design"
                  fill
                  priority
                  quality={95}
                  sizes="(max-width: 1280px) 100vw, 1240px"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(7,9,14,0.08) 0%, rgba(7,9,14,0.12) 55%, rgba(7,9,14,0.78) 100%)",
                  }}
                />

                {/* Glass Overlay Telemetry Strip */}
                <div className="absolute inset-x-4 sm:inset-x-8 bottom-4 sm:bottom-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#E8D49E]">
                      01 / Signature Concept · Residential Architecture
                    </p>
                    <h2 className="font-heading text-2xl sm:text-4xl text-white">
                      Material Harmony &amp; Spatial Flow
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {[
                      { label: "Concepts", val: `${projects.length}+` },
                      { label: "Visuals", val: "2D & 3D" },
                      { label: "Interactive", val: "Move Cursor" },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-t-xl rounded-b-md bg-[#0D0E12]/70 backdrop-blur-xl border border-white/15 px-3.5 py-2"
                      >
                        <p className="text-[9px] font-mono uppercase tracking-[0.18em] text-white/55">
                          {metric.label}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-white">
                          {metric.val}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FloatingGlassBox>
          </motion.div>
        </div>

        {/* ===== ACT II: ASSEMBLING SPATIAL GLASS TILES ON SCROLL ===== */}
        <div className="py-20 sm:py-28 space-y-12 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#A5B4FC]">
                [ Scroll-Driven Archive · Spatial Motion ]
              </p>
              <h2 className="font-heading text-4xl sm:text-6xl text-white leading-[0.94]">
                Every surface curated to feel calm, tactile and enduring.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/65 max-w-sm leading-relaxed">
              Gliding glass planes respond smoothly to your scroll while real
              stone, timber and lighting study photographs assemble in depth.
            </p>
          </div>

          {/* Row 1 Gliding Left */}
          <motion.div
            style={reducedMotion ? undefined : { x: rowOneX }}
            className="flex gap-5 sm:gap-7 px-6 w-max will-change-transform"
          >
            {PARALLAX_TILES_TOP.map((tile) => (
              <Link
                key={tile.title}
                href={resolveProjectHref(tile.slug)}
                className="w-[78vw] sm:w-[44vw] lg:w-[31vw] shrink-0 block"
              >
                <FloatingGlassBox tone="dark" intensity={0.68}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={tile.image}
                      alt={tile.title}
                      fill
                      sizes="(max-width: 768px) 80vw, 32vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07090E]/85 via-transparent to-transparent" />
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E8D49E]">
                          {tile.tag}
                        </p>
                        <p className="font-heading text-2xl text-white">
                          {tile.title}
                        </p>
                      </div>
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white group-hover:bg-[#6366F1] transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </FloatingGlassBox>
              </Link>
            ))}
          </motion.div>

          {/* Row 2 Counter-Gliding Right */}
          <motion.div
            style={reducedMotion ? undefined : { x: rowTwoX }}
            className="flex gap-5 sm:gap-7 px-6 w-max will-change-transform"
          >
            {PARALLAX_TILES_BOTTOM.map((tile) => (
              <Link
                key={tile.title}
                href={resolveProjectHref(tile.slug)}
                className="w-[78vw] sm:w-[44vw] lg:w-[31vw] shrink-0 block"
              >
                <FloatingGlassBox tone="dark" intensity={0.68}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={tile.image}
                      alt={tile.title}
                      fill
                      sizes="(max-width: 768px) 80vw, 32vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07090E]/85 via-transparent to-transparent" />
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#A5B4FC]">
                          {tile.tag}
                        </p>
                        <p className="font-heading text-2xl text-white">
                          {tile.title}
                        </p>
                      </div>
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white group-hover:bg-[#6366F1] transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </FloatingGlassBox>
              </Link>
            ))}
          </motion.div>
        </div>

        {/* ===== ACT III: INTERACTIVE SPATIAL CHAPTER STAGE ===== */}
        <div className="max-w-7xl mx-auto px-6 pt-6 pb-24 sm:pb-32">
          <FloatingGlassBox
            tone="dark"
            hoverLift={false}
            innerClassName="p-6 sm:p-10 lg:p-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Chapter selector queue */}
              <div className="lg:col-span-5 space-y-3">
                <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#E8D49E] mb-4">
                  [ Material &amp; Space Study ]
                </p>
                {CHAPTERS.map((ch, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onMouseEnter={() => setActiveChapterIdx(idx)}
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`w-full text-left rounded-t-xl rounded-b-md px-5 py-4 border transition-all ${
                        isActive
                          ? "bg-white/14 border-white/30 text-white shadow-lg"
                          : "bg-white/[0.03] border-white/10 text-white/65 hover:bg-white/[0.08] hover:text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#A5B4FC]">
                            {ch.code} · {ch.category}
                          </p>
                          <p className="font-heading text-2xl sm:text-3xl text-white">
                            {ch.title}
                          </p>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isActive
                              ? "translate-x-0 text-[#E8D49E]"
                              : "-translate-x-1 opacity-40"
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active architectural chapter showcase frame */}
              <div className="lg:col-span-7 space-y-5">
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/15 bg-[#0B0C10]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeChapter.id}
                      initial={
                        reducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0.25, scale: 1.03 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0.25 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={activeChapter.image}
                        alt={activeChapter.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 55vw"
                        className="object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07090E]/75 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute top-4 left-4 rounded-t-xl rounded-b-md bg-[#07090E]/75 backdrop-blur-md border border-white/20 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E8D49E]">
                    {activeChapter.materials}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-white/80 leading-relaxed max-w-xl">
                    {activeChapter.description}
                  </p>
                  <Link
                    href={resolveProjectHref(activeChapter.slug)}
                    className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/15 hover:bg-[#6366F1] border border-white/25 text-white px-5 py-3 text-xs tracking-[0.16em] uppercase font-medium transition-colors shrink-0"
                  >
                    View Concept
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </FloatingGlassBox>
        </div>
      </div>
    </section>
  );
}
