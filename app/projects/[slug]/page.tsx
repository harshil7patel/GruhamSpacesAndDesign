import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { PROJECTS } from "@/lib/site-data";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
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
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <div className="pt-28 sm:pt-36 pb-24 bg-[#F5F4F0]">
      <div className="max-w-6xl mx-auto px-6 space-y-14">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#5A554E] hover:text-[#2546F0] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        {/* Header */}
        <Reveal>
          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#0D0C0A] text-[#F5F4F0] px-3.5 py-1 text-[10px] tracking-[0.16em] uppercase">
                {project.status}
              </span>
              <span className="text-xs tracking-[0.2em] uppercase text-[#2546F0] font-semibold">
                {project.category}
              </span>
            </div>
            <h1 className="font-heading text-4xl sm:text-6xl text-[#141210]">
              {project.title}
            </h1>
            <p className="text-base sm:text-lg text-[#5A554E] leading-relaxed">
              {project.description}
            </p>
          </div>
        </Reveal>

        {/* Main Image */}
        <Reveal delay={0.1}>
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#E9E7E0] border border-[#141210]/10 shadow-xl">
            <Image
              src={project.image}
              alt={project.title}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover"
            />
          </div>
        </Reveal>

        {/* Interactive Before & After Slider (when available) */}
        {project.beforeImage && project.afterImage && (
          <Reveal>
            <section className="space-y-6 bg-[#E9E7E0]/70 rounded-2xl p-6 sm:p-10 border border-[#141210]/10">
              <div className="space-y-1">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#2546F0] font-semibold">
                  Concept Visualisation — Drag to Compare
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl text-[#141210]">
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
                  <div className="bg-white rounded-xl p-4 border border-[#141210]/10">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#5A554E] font-semibold mb-1">
                      Before
                    </p>
                    <p className="text-sm text-[#141210]">
                      {project.beforeCaption}
                    </p>
                  </div>
                )}
                {project.afterCaption && (
                  <div className="bg-white rounded-xl p-4 border border-[#141210]/10">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#2546F0] font-semibold mb-1">
                      After
                    </p>
                    <p className="text-sm text-[#141210]">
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
          <div className="lg:col-span-7 bg-white rounded-2xl p-8 border border-[#141210]/10 space-y-5">
            <h2 className="font-heading text-3xl text-[#141210]">
              Concept Highlights
            </h2>
            <ul className="space-y-3.5">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm sm:text-base text-[#5A554E]"
                >
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#2546F0]/10 text-[#2546F0] shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-[#0D0C0A] text-[#F5F4F0] rounded-2xl p-8 space-y-5">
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
              className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F0] text-[#0D0C0A] px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#C6A464] transition-colors"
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
