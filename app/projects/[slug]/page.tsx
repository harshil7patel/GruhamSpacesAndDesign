import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { PROJECTS } from "@/lib/site-data";
import { getLiveProjectBySlug } from "@/lib/live-data";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { ProjectPhotoCarousel } from "@/components/ProjectPhotoCarousel";
import { Reveal } from "@/components/MotionPrimitives";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getLiveProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.summary,
  };
}

async function LiveProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const project = await getLiveProjectBySlug(slug);
  if (!project) notFound();

  const allPhotos = [
    project.image,
    ...(project.galleryImages ?? []).filter((u) => u && u !== project.image),
  ];

  return (
    <div className="pt-28 sm:pt-36 pb-24 bg-transparent">
      <div className="max-w-6xl mx-auto px-6 space-y-14">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#5A554E] hover:text-[#6366F1] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        {/* Header */}
        <Reveal>
          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#131313] text-[#F5F5F5] px-3.5 py-1 text-[10px] tracking-[0.16em] uppercase">
                {project.status}
              </span>
              <span className="text-xs tracking-[0.2em] uppercase text-[#6366F1] font-semibold">
                {project.category}
              </span>
            </div>
            <h1 className="font-heading text-4xl sm:text-6xl text-[#131313]">
              {project.title}
            </h1>
            <p className="text-base sm:text-lg text-[#525252] leading-relaxed">
              {project.description || project.summary}
            </p>
          </div>
        </Reveal>

        {/* Main Image & Horizontal Carousel */}
        <Reveal delay={0.1}>
          <ProjectPhotoCarousel images={allPhotos} title={project.title} />
        </Reveal>

        {/* Interactive Before & After Slider (when available) */}
        {project.beforeImage && project.afterImage && (
          <Reveal>
            <section className="space-y-6 bg-white/55 backdrop-blur-xl rounded-2xl p-6 sm:p-10 border border-white/60">
              <div className="space-y-1">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#6366F1] font-semibold">
                  Concept Visualisation — Drag to Compare
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl text-[#131313]">
                  Before &amp; After Transformation
                </h2>
              </div>

              <BeforeAfterSlider
                beforeSrc={project.beforeImage}
                afterSrc={project.afterImage}
                alt={project.title}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {project.beforeCaption && (
                  <div className="bg-white/70 rounded-xl p-4 border border-white/60">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#525252] font-semibold mb-1">
                      Before
                    </p>
                    <p className="text-sm text-[#131313]">
                      {project.beforeCaption}
                    </p>
                  </div>
                )}
                {project.afterCaption && (
                  <div className="bg-white/70 rounded-xl p-4 border border-white/60">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#6366F1] font-semibold mb-1">
                      After
                    </p>
                    <p className="text-sm text-[#131313]">
                      {project.afterCaption}
                    </p>
                  </div>
                )}
              </div>
            </section>
          </Reveal>
        )}

        {/* Highlights + Enquiry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white/55 backdrop-blur-xl rounded-2xl p-8 border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] space-y-5">
            <h2 className="font-heading text-3xl text-[#131313]">
              Concept Highlights
            </h2>
            <ul className="space-y-3.5">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm sm:text-base text-[#525252]"
                >
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#6366F1]/10 text-[#6366F1] shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-[#0D0C0A]/85 backdrop-blur-2xl border border-white/15 text-[#F5F4F0] rounded-2xl p-8 space-y-5 shadow-xl">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#C6A464]">
              Interested in this direction?
            </p>
            <h2 className="font-heading text-3xl text-[#F5F4F0]">
              Plan a similar space for your home or office
            </h2>
            <p className="text-sm text-[#F5F4F0]/75 leading-relaxed">
              Every layout, material and finish is tailored to your room
              dimensions, daily needs and agreed budget.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/15 backdrop-blur-xl border border-white/25 text-[#F5F5F5] px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1]/80 transition-colors"
            >
              Enquire About This Concept
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LiveProjectDetail params={params} />
    </Suspense>
  );
}
