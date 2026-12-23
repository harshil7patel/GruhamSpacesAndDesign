"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ProjectItem } from "@/lib/site-data";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";

export function EditorialProjectIndex({
  projects,
}: {
  projects: ProjectItem[];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const [nearViewport, setNearViewport] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const activeProject = projects[hoveredIdx] ?? projects[0];

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearViewport(true);
          obs.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!projects.length || !activeProject) return null;

  return (
    <div
      ref={rootRef}
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
    >
      {/* Left: Typographic index list */}
      <div className="lg:col-span-7 divide-y divide-[#141210]/15 border-y border-[#141210]/15">
        {projects.map((project, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onPointerEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              className="group flex items-center justify-between gap-4 py-6 sm:py-7 transition-colors duration-300"
            >
              <div className="flex items-center gap-3.5 sm:gap-7 min-w-0">
                <div className="relative w-14 h-11 rounded-xl overflow-hidden shrink-0 border border-[#141210]/15 lg:hidden">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <span
                  className={`hidden sm:inline text-xs tracking-[0.2em] font-medium transition-colors duration-300 ${
                    isHovered ? "text-[#6366F1]" : "text-[#5A554E]"
                  }`}
                >
                  0{idx + 1}
                </span>
                <div className="space-y-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                  <h3
                    className={`font-heading text-3xl sm:text-4xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHovered
                        ? "text-[#6366F1] translate-x-1.5"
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
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
                  isHovered
                    ? "bg-[#6366F1] border-[#6366F1] text-[#F5F4F0] scale-105"
                    : "border-[#141210]/20 text-[#141210]"
                }`}
              >
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Right: Preloaded sticky editorial preview frame with zero-lag GPU crossfade */}
      <div className="lg:col-span-5 lg:sticky lg:top-28">
        <Link href={`/projects/${activeProject.slug}`} className="group block">
          <FloatingGlassBox tone="dark">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#141210]">
              {projects.map((project, idx) => {
                const isActive = idx === hoveredIdx;
                return (
                  <div
                    key={project.slug}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 will-change-[opacity,transform] ${
                      shouldReduceMotion
                        ? ""
                        : "transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    }`}
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform:
                        shouldReduceMotion || isActive
                          ? "translate3d(0, 0, 0) scale(1)"
                          : "translate3d(0, 0, 0) scale(1.04)",
                      zIndex: isActive ? 2 : 1,
                      pointerEvents: isActive ? "auto" : "none",
                    }}
                  >
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      loading={nearViewport || idx === 0 ? "eager" : "lazy"}
                      decoding="async"
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                );
              })}

              <span className="absolute top-4 left-4 z-10 rounded-full bg-[#0D0C0A]/80 backdrop-blur-md text-[#F5F4F0] px-3.5 py-1 text-[10px] tracking-[0.16em] uppercase transition-all duration-300">
                {activeProject.status}
              </span>
            </div>

            <div className="p-6 text-[#F5F4F0] grid">
              {projects.map((project, idx) => {
                const isActive = idx === hoveredIdx;
                return (
                  <div
                    key={project.slug}
                    aria-hidden={!isActive}
                    className={`col-start-1 row-start-1 space-y-2 ${
                      shouldReduceMotion
                        ? ""
                        : "transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    }`}
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform:
                        shouldReduceMotion || isActive
                          ? "translate3d(0, 0, 0)"
                          : "translate3d(0, 6px, 0)",
                      pointerEvents: isActive ? "auto" : "none",
                    }}
                  >
                    <p className="text-[11px] tracking-[0.2em] uppercase text-[#C6A464]">
                      {project.category}
                    </p>
                    <p className="text-sm text-[#F5F4F0]/80 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </FloatingGlassBox>
        </Link>
      </div>
    </div>
  );
}
