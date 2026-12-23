"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ProjectItem } from "@/lib/site-data";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";

export function EditorialProjectIndex({
  projects,
}: {
  projects: ProjectItem[];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const shouldReduceMotion = useReducedMotion();
  const activeProject = projects[hoveredIdx] ?? projects[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      {/* Left: dsgninterior.se-inspired typographic index list */}
      <div className="lg:col-span-7 divide-y divide-[#141210]/15 border-y border-[#141210]/15">
        {projects.map((project, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              className="group flex items-center justify-between gap-4 py-6 sm:py-7 transition-colors"
            >
              <div className="flex items-baseline gap-5 sm:gap-8">
                <span
                  className={`text-xs tracking-[0.2em] font-medium transition-colors ${
                    isHovered ? "text-[#6366F1]" : "text-[#5A554E]"
                  }`}
                >
                  0{idx + 1}
                </span>
                <div className="space-y-1">
                  <h3
                    className={`font-heading text-3xl sm:text-4xl transition-colors ${
                      isHovered
                        ? "text-[#6366F1]"
                        : "text-[#141210] group-hover:text-[#6366F1]"
                    }`}
                  >
                    {project.title}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] tracking-[0.16em] uppercase text-[#5A554E]">
                    <span>{project.category}</span>
                    <span>·</span>
                    <span>{project.status}</span>
                  </div>
                </div>
              </div>

              <span
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all shrink-0 ${
                  isHovered
                    ? "bg-[#6366F1] border-[#6366F1] text-[#F5F4F0]"
                    : "border-[#141210]/20 text-[#141210]"
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Right: Sticky editorial preview frame */}
      <div className="lg:col-span-5 lg:sticky lg:top-28">
        <Link href={`/projects/${activeProject.slug}`} className="block">
          <FloatingGlassBox tone="dark">
            <div className="relative aspect-[4/3] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.slug}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.4, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.4 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeProject.image}
                    alt={activeProject.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </motion.div>
              </AnimatePresence>
              <span className="absolute top-4 left-4 rounded-full bg-[#0D0C0A]/80 backdrop-blur-md text-[#F5F4F0] px-3.5 py-1 text-[10px] tracking-[0.16em] uppercase">
                {activeProject.status}
              </span>
            </div>
            <div className="p-6 text-[#F5F4F0] space-y-2">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#C6A464]">
                {activeProject.category}
              </p>
              <p className="text-sm text-[#F5F4F0]/80 leading-relaxed">
                {activeProject.summary}
              </p>
            </div>
          </FloatingGlassBox>
        </Link>
      </div>
    </div>
  );
}
