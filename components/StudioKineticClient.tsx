"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { BRAND, PROCESS_STEPS } from "@/lib/site-data";
import { SpringPillTabs } from "@/components/SpringPillTabs";

const PHILOSOPHY = [
  {
    number: "01",
    title: "Personal first",
    tag: "ROUTINES · PRIORITIES",
    desc: "Every plan begins with your routines, priorities and taste.",
  },
  {
    number: "02",
    title: "Purpose in every detail",
    tag: "LAYOUTS · LIGHTING · STORAGE",
    desc: "Layouts, lighting and storage work together—not as afterthoughts.",
  },
  {
    number: "03",
    title: "Warm, lasting expression",
    tag: "MATERIALS · PROPORTION",
    desc: "Balanced materials and quiet character create rooms that endure.",
  },
];

const MATERIALS = [
  {
    code: "MAT-01",
    title: "Substrates",
    items: "Plywood, MDF and HDHMR—subject to specification.",
    image: "/images/studio/wardrobe-atelier.jpg",
  },
  {
    code: "MAT-02",
    title: "Surface Finishes",
    items: "Laminates, veneer and acrylic finishes.",
    image: "/images/studio/tv-architectural.jpg",
  },
  {
    code: "MAT-03",
    title: "Details & Accents",
    items: "Hardware, stone, tile, glass, fabrics and lighting.",
    image: "/images/studio/living-warm-real.jpg",
  },
];

const CLIENT_WORKFLOW = [
  "Listen actively to your needs",
  "Present ideas with clear visuals",
  "Share transparent estimates",
  "Document approvals at each stage",
  "Communicate progress regularly",
  "Discuss after-sales support as agreed",
];

const QUOTATION_POINTS = [
  {
    number: "01",
    title: "Scope",
    desc: "Defined deliverables and item-wise estimates.",
  },
  {
    number: "02",
    title: "Specifications",
    desc: "Materials detailed; exclusions clearly noted.",
  },
  {
    number: "03",
    title: "Execution",
    desc: "Labour and installation included where applicable.",
  },
  {
    number: "04",
    title: "Milestones",
    desc: "Payment stages and timeline overview.",
  },
  {
    number: "05",
    title: "Changes",
    desc: "A documented approval process before variation.",
  },
];

type StudioTab = "philosophy" | "process" | "materials" | "quotation";

const TABS: Array<{ id: StudioTab; label: string; code: string }> = [
  { id: "philosophy", label: "Philosophy", code: "01" },
  { id: "process", label: "Design Process", code: "02" },
  { id: "materials", label: "Materials", code: "03" },
  { id: "quotation", label: "How We Work", code: "04" },
];

export function StudioKineticClient() {
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<StudioTab>("philosophy");
  const [hoveredStep, setHoveredStep] = useState<number | null>(0);

  return (
    <div className="pt-28 sm:pt-36 pb-24 relative overflow-hidden">
      {/* Subtle softglossary-style dot-matrix background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.14]"
        style={{
          backgroundImage: "radial-gradient(#131313 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Header */}
      <section className="max-w-7xl mx-auto px-6 pb-12 sm:pb-16">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl space-y-5"
        >
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
            [ STUDIO GLOSSARY · {BRAND.location} ]
          </p>
          <h1 className="font-heading text-5xl sm:text-7xl lg:text-8xl text-[#131313] leading-[0.95]">
            Beauty performs best when grounded in everyday life.
          </h1>
          <p className="text-base text-[#525252] leading-relaxed max-w-2xl">
            At {BRAND.name}, our studio brings together thoughtful planning,
            practical detailing and a calm contemporary point of view—from first
            conversation to resolved design direction.
          </p>
        </motion.div>
      </section>

      {/* Tactile Folder Tabs (softglossary.space inspired) */}
      <section className="max-w-7xl mx-auto px-6 pt-4 space-y-10">
        <SpringPillTabs
          groupId="studio-main-tabs"
          ariaLabel="Studio sections"
          value={activeTab}
          onChange={setActiveTab}
          className="border-b border-[#131313]/15 pb-4"
          options={TABS.map((tab) => ({
            id: tab.id,
            label: `[${tab.code}] ${tab.label}`,
          }))}
        />

        <AnimatePresence mode="wait">
          {/* TAB 1: PHILOSOPHY */}
          {activeTab === "philosophy" && (
            <motion.div
              key="philosophy"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {PHILOSOPHY.map((item, idx) => (
                <motion.div
                  key={item.number}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08, duration: 0.45 }}
                  className="group bg-white/60 backdrop-blur-xl rounded-2xl p-8 border border-white/70 shadow-[0_8px_32px_rgba(19,19,19,0.06)] hover:border-[#6366F1]/50 transition-all space-y-4"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-[#6366F1]">
                    <span>[{item.number}]</span>
                    <span className="text-[#525252]">{item.tag}</span>
                  </div>
                  <h2 className="font-heading text-4xl text-[#131313] group-hover:text-[#6366F1] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#525252] leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* TAB 2: 7-STEP PROCESS (Kinetic Glossary Rows) */}
          {activeTab === "process" && (
            <motion.div
              key="process"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/70 shadow-[0_8px_32px_rgba(19,19,19,0.06)] divide-y divide-[#131313]/10 overflow-hidden"
            >
              {PROCESS_STEPS.map((item, idx) => {
                const isOpen = hoveredStep === idx;
                return (
                  <div
                    key={item.step}
                    onMouseEnter={() => setHoveredStep(idx)}
                    onClick={() => setHoveredStep(idx)}
                    className={`px-6 sm:px-10 py-6 cursor-pointer transition-colors ${
                      isOpen ? "bg-[#131313] text-[#F5F5F5]" : "hover:bg-white/70"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-baseline gap-5">
                        <span
                          className={`font-mono text-xs tracking-[0.2em] ${
                            isOpen ? "text-[#a5b4fc]" : "text-[#6366F1]"
                          }`}
                        >
                          [{item.step}]
                        </span>
                        <h3 className="font-heading text-3xl sm:text-4xl">
                          {item.title}
                        </h3>
                      </div>
                      <p
                        className={`text-sm sm:max-w-md ${
                          isOpen ? "text-white/80" : "text-[#525252]"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* TAB 3: MATERIALS & FINISHES */}
          {activeTab === "materials" && (
            <motion.div
              key="materials"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {MATERIALS.map((mat) => (
                  <div
                    key={mat.code}
                    className="rounded-2xl overflow-hidden bg-white/60 backdrop-blur-xl border border-white/70 shadow-lg"
                  >
                    <div className="relative aspect-[3/2]">
                      <Image
                        src={mat.image}
                        alt={mat.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-2">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#6366F1]">
                        {mat.code}
                      </p>
                      <h3 className="font-heading text-3xl text-[#131313]">
                        {mat.title}
                      </h3>
                      <p className="text-sm text-[#525252] leading-relaxed">
                        {mat.items}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="font-mono text-xs text-[#525252] text-center">
                * Final specifications depend on the approved design, budget,
                product availability and client sign-off.
              </p>
            </motion.div>
          )}

          {/* TAB 4: HOW WE WORK & QUOTATION */}
          {activeTab === "quotation" && (
            <motion.div
              key="quotation"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
            >
              <div className="lg:col-span-6 bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/70 shadow-lg space-y-6">
                <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#6366F1]">
                  [ Client Workflow ]
                </p>
                <h2 className="font-heading text-4xl text-[#131313]">
                  Straightforward at every step
                </h2>
                <ul className="space-y-3.5">
                  {CLIENT_WORKFLOW.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-3 text-sm sm:text-base text-[#131313]"
                    >
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#6366F1]/15 text-[#6366F1] shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-6 bg-[#131313]/85 backdrop-blur-2xl text-[#F5F5F5] rounded-3xl p-8 border border-white/15 shadow-xl space-y-6">
                <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#a5b4fc]">
                  [ Project Planning &amp; Quotation ]
                </p>
                <div className="divide-y divide-white/10">
                  {QUOTATION_POINTS.map((q) => (
                    <div key={q.number} className="py-3.5 flex gap-4">
                      <span className="font-mono text-xs text-[#a5b4fc] pt-1">
                        [{q.number}]
                      </span>
                      <div className="space-y-0.5">
                        <h3 className="font-heading text-2xl text-white">
                          {q.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/75">
                          {q.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/15 backdrop-blur-xl border border-white/25 text-white px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors"
                >
                  Book a Consultation
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
