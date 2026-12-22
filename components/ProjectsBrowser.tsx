"use client";

import { useState } from "react";
import { PROJECT_CATEGORIES, ProjectCategory, ProjectItem } from "@/lib/site-data";
import { ProjectCard } from "@/components/ProjectCard";

export function ProjectsBrowser({ projects }: { projects: ProjectItem[] }) {
  const [selected, setSelected] = useState<"All" | ProjectCategory>("All");

  const filtered =
    selected === "All"
      ? projects
      : projects.filter((p) => p.category === selected);

  return (
    <div className="space-y-10">
      {/* Category Filter Pills */}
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
              className={`rounded-full px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase transition-colors ${
                active
                  ? "bg-[#0D0C0A] text-[#F5F4F0]"
                  : "bg-white text-[#141210]/75 border border-[#141210]/15 hover:border-[#2546F0] hover:text-[#2546F0]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}
