import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getLiveDbProjectsOnly } from "@/lib/live-data";
import { ProjectsBrowser } from "@/components/ProjectsBrowser";
import { ProjectsComingSoon } from "@/components/ProjectsComingSoon";

export const metadata: Metadata = {
  title: "Projects & Concepts",
  description:
    "Explore residential and commercial projects and design concepts by Gruham Spaces & Design in Vadodara, Gujarat.",
};

async function LiveProjectsContent() {
  await connection();
  const dbProjects = await getLiveDbProjectsOnly();

  if (dbProjects.length === 0) {
    return <ProjectsComingSoon />;
  }

  return <ProjectsBrowser projects={dbProjects} />;
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1A33]" />}>
      <LiveProjectsContent />
    </Suspense>
  );
}
