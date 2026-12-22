import type { Metadata } from "next";
import { PROJECTS } from "@/lib/site-data";
import { ProjectsBrowser } from "@/components/ProjectsBrowser";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Projects & Concepts",
  description:
    "Explore residential and commercial design concepts by Gruham Spaces & Design across Living, Kitchen, Bedroom, Wardrobe, TV unit and Commercial spaces.",
};

export default function ProjectsPage() {
  return (
    <div className="pt-28 sm:pt-36 pb-24 bg-[#F5F4F0]">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        <Reveal>
          <div className="max-w-3xl space-y-4">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#2546F0] font-semibold">
              Portfolio Index
            </p>
            <h1 className="font-heading text-5xl sm:text-6xl text-[#141210]">
              Spaces &amp; Design Concepts
            </h1>
            <p className="text-base text-[#5A554E] leading-relaxed">
              Every visual below is clearly labelled as a{" "}
              <span className="font-medium text-[#141210]">Design concept</span>{" "}
              or{" "}
              <span className="font-medium text-[#141210]">
                Completed project
              </span>
              . All current portfolio images are design concepts created to show
              planning, finishes and spatial direction.
            </p>
          </div>
        </Reveal>

        <ProjectsBrowser projects={PROJECTS} />
      </div>
    </div>
  );
}
