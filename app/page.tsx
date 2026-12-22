import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND, PROJECTS, SERVICES } from "@/lib/site-data";
import { WalkthroughHero } from "@/components/WalkthroughHero";
import { EditorialProjectIndex } from "@/components/EditorialProjectIndex";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { Reveal, StaggerItem } from "@/components/MotionPrimitives";

export default function HomePage() {
  const featuredProjects = PROJECTS.filter((p) => p.featured);
  const livingTransform = PROJECTS[0];

  return (
    <div>
      {/* 1. Continuous Camera-Pan Walkthrough Hero (matching reference video) */}
      <WalkthroughHero />

      {/* 2. Architectural Manifesto Band (inspired by dsgninterior.se) */}
      <section className="py-24 sm:py-32 bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-3">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                  01 / Manifesto
                </p>
              </div>
              <div className="lg:col-span-9 space-y-8">
                <h2 className="font-heading text-4xl sm:text-6xl lg:text-7xl leading-[1.02] text-[#141210]">
                  Spaces shaped around{" "}
                  <span className="italic text-[#5A554E]">real life</span>—where
                  calm aesthetics and everyday function move together.
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-[#141210]/15">
                  <p className="text-sm sm:text-base text-[#5A554E] leading-relaxed">
                    {BRAND.name} is a {BRAND.location} interior design studio
                    creating thoughtful residential and commercial environments
                    tailored to each client&apos;s routines, context and budget.
                  </p>
                  <div className="flex flex-col justify-between items-start gap-6">
                    <p className="text-sm sm:text-base text-[#5A554E] leading-relaxed">
                      From AutoCAD 2D drawings and 3D visualisations to material
                      guidance and site-aligned coordination, every decision is
                      transparent and documented.
                    </p>
                    <Link
                      href="/studio"
                      className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#141210] border-b border-[#141210] pb-1 hover:text-[#6366F1] hover:border-[#2546F0] transition-colors"
                    >
                      Explore Our Studio &amp; Process
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Editorial Project Index (dsgninterior.se hover-preview style) */}
      <section className="py-24 sm:py-32 bg-[#E9E7E0]/55 border-y border-[#141210]/10">
        <div className="max-w-7xl mx-auto px-6 space-y-14">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                  02 / Selected Concepts
                </p>
                <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl text-[#141210]">
                  Featured spaces
                </h2>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0C0A] text-[#F5F4F0] px-6 py-3 text-[11px] tracking-[0.16em] uppercase hover:bg-[#6366F1] transition-colors self-start md:self-auto"
              >
                All 20 Concepts
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <EditorialProjectIndex projects={featuredProjects} />
        </div>
      </section>

      {/* 4. Interactive Before / After Slider */}
      {livingTransform.beforeImage && livingTransform.afterImage && (
        <section className="py-24 sm:py-32 bg-[#F5F4F0]">
          <div className="max-w-7xl mx-auto px-6 space-y-10">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                    03 / Spatial Transformation · Design Concept
                  </p>
                  <h2 className="font-heading text-4xl sm:text-5xl text-[#141210]">
                    Drag to compare Before &amp; After
                  </h2>
                </div>
                <p className="lg:col-span-5 text-sm text-[#5A554E] leading-relaxed">
                  Concept visualisation showing how an empty, neutral shell is
                  reimagined with composed seating, integrated TV storage and
                  warm architectural lighting.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <BeforeAfterSlider
                beforeSrc={livingTransform.beforeImage}
                afterSrc={livingTransform.afterImage}
                alt={livingTransform.title}
              />
            </Reveal>
          </div>
        </section>
      )}

      {/* 5. Services Architectural Grid */}
      <section className="py-24 sm:py-32 bg-[#E9E7E0]/55 border-t border-[#141210]/10">
        <div className="max-w-7xl mx-auto px-6 space-y-14">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                  04 / Capabilities
                </p>
                <h2 className="font-heading text-4xl sm:text-5xl text-[#141210]">
                  Design, detailed end to end.
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#141210] border-b border-[#141210] pb-1 hover:text-[#6366F1] hover:border-[#2546F0] transition-colors self-start md:self-auto"
              >
                Explore Services &amp; Broker Partnership
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map((service, idx) => (
              <StaggerItem key={service.number} index={idx}>
                <div className="h-full bg-white rounded-2xl p-6 border border-[#141210]/10 hover:border-[#6366F1]/40 transition-colors space-y-3">
                  <span className="text-xs tracking-[0.2em] text-[#C6A464] font-semibold">
                    {service.number}
                  </span>
                  <h3 className="font-heading text-2xl text-[#141210]">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#5A554E] leading-relaxed">
                    {service.summary}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Obsidian Enquiry CTA */}
      <section className="py-24 sm:py-32 bg-[#0D0C0A] text-[#F5F4F0]">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-7">
          <Reveal>
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#C6A464]">
              {BRAND.tagline}
            </p>
            <h2 className="font-heading text-5xl sm:text-6xl lg:text-7xl text-[#F5F4F0] mt-3">
              Let&apos;s shape your space.
            </h2>
            <p className="text-sm sm:text-base text-[#F5F4F0]/75 max-w-2xl mx-auto leading-relaxed mt-5">
              Tell us about your residential or commercial project in{" "}
              {BRAND.location}. We begin every conversation with active
              listening and transparent estimates.
            </p>
            <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F0] text-[#0D0C0A] px-7 py-3.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#C6A464] transition-colors"
              >
                Start an Enquiry
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#F5F4F0]/30 text-[#F5F4F0] px-7 py-3.5 text-xs tracking-[0.16em] uppercase hover:bg-[#F5F4F0]/10 transition-colors"
              >
                WhatsApp {BRAND.phoneDisplay}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
