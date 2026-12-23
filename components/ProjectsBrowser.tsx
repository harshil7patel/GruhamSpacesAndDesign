"use client";

import { useState } from "react";
import { PROJECT_CATEGORIES, ProjectCategory, ProjectItem } from "@/lib/site-data";
import { ProjectCard } from "@/components/ProjectCard";
import { CylindricalGallery3D } from "@/components/CylindricalGallery3D";
import { GlossaryBackdrop } from "@/components/GlossaryShell";
import { StaggerItem } from "@/components/MotionPrimitives";
import { SpringPillTabs } from "@/components/SpringPillTabs";
import { ViewModeToggle } from "@/components/ViewModeToggle";

export function ProjectsBrowser({
  projects,
  categories,
}: {
  projects: ProjectItem[];
  categories?: string[];
}) {
  const [selected, setSelected] = useState<"All" | ProjectCategory>("All");
  const [viewMode, setViewMode] = useState<"gallery" | "list">("list");

  const filterList = [
    "All",
    ...(categories && categories.length > 0
      ? categories
      : PROJECT_CATEGORIES.filter((c) => c !== "All")),
  ];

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
    <div className="pt-28 sm:pt-36 pb-24 bg-transparent relative">
      <GlossaryBackdrop />
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
            [ Portfolio Index ]
          </p>
          <h1 className="font-heading text-5xl sm:text-7xl text-[#131313] leading-[0.95]">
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
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-10 space-y-10">

        {/* Category Filter Pills + Sleek Gallery / List Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <SpringPillTabs
            groupId="projects-category"
            ariaLabel="Filter projects by space type"
            variant="compact"
            value={selected}
            onChange={setSelected}
            options={filterList.map((category) => ({
              id: category,
              label: category,
            }))}
          />

          <div className="self-start lg:self-auto">
            <ViewModeToggle
              groupId="projects-view-mode"
              value={viewMode}
              onChange={setViewMode}
              tone="light"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((project, idx) => (
            <StaggerItem key={project.slug} index={idx}>
              <ProjectCard project={project} />
            </StaggerItem>
          ))}
        </div>
      </div>
    </div>
  );
}
