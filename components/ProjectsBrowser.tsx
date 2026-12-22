"use client";

import { useState } from "react";
import { PROJECT_CATEGORIES, ProjectCategory, ProjectItem } from "@/lib/site-data";
import { ProjectCard } from "@/components/ProjectCard";
import { CylindricalGallery3D } from "@/components/CylindricalGallery3D";

export function ProjectsBrowser({ projects }: { projects: ProjectItem[] }) {
  const [selected, setSelected] = useState<"All" | ProjectCategory>("All");
  const [viewMode, setViewMode] = useState<"gallery" | "list">("list");

  const filtered =
    selected === "All"
      ? projects
      : projects.filter((p) => p.category === selected);

  if (viewMode === "gallery") {
    return (
      <div className="relative bg-[#0B1A33]">
        <CylindricalGallery3D
          projects={filtered}
          fullScreen
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      </div>
    );
  }

  return (
    <div className="pt-28 sm:pt-36 pb-24 bg-transparent">
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        <div className="max-w-3xl space-y-4">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
            Portfolio Index
          </p>
          <h1 className="font-heading text-5xl sm:text-6xl text-[#131313]">
            Projects
          </h1>
          <p className="text-base text-[#525252] leading-relaxed">
            Every visual below is clearly labelled as a{" "}
            <span className="font-medium text-[#131313]">Design concept</span>{" "}
            or{" "}
            <span className="font-medium text-[#131313]">
              Completed project
            </span>
            .
          </p>
        </div>

        {/* Category Filter Pills + [•] GALLERY / [ ] LIST Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter projects by space type"
            className="flex flex-wrap items-center gap-2.5"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const active = selected === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelected(category)}
                  className={`rounded-full px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase backdrop-blur-xl transition-colors ${
                    active
                      ? "bg-[#131313]/80 text-[#F5F5F5] border border-white/20"
                      : "bg-white/55 text-[#131313]/80 border border-white/60 hover:bg-white/80 hover:text-[#6366F1]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-4 self-start lg:self-auto rounded-full bg-[#131313]/75 backdrop-blur-xl border border-white/20 text-[#F5F5F5] px-5 py-2.5 text-[11px] tracking-[0.18em] uppercase">
            <button
              type="button"
              onClick={() => setViewMode("gallery")}
              className="text-white/60 hover:text-white transition-colors"
            >
              [ ] Gallery
            </button>
            <span className="text-white/25">|</span>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className="text-[#a5b4fc] font-semibold"
            >
              [•] List
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </div>
  );
}
