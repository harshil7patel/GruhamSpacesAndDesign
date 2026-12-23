import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { BRAND, PROJECTS } from "@/lib/site-data";
import {
  getLiveProjects,
  getLiveServices,
  getLiveSiteSettings,
} from "@/lib/live-data";
import { StoneHouseScrollHero } from "@/components/ui/stone-house-scroll-hero";
import { EditorialProjectIndex } from "@/components/EditorialProjectIndex";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { GlossaryBackdrop } from "@/components/GlossaryShell";
import { CustomSectionsBlock } from "@/components/CustomSectionsBlock";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";
import { Reveal, StaggerItem } from "@/components/MotionPrimitives";

async function LiveHomeContent() {
  await connection();
  const [projects, services, settings] = await Promise.all([
    getLiveProjects(),
    getLiveServices(),
    getLiveSiteSettings(),
  ]);

  const featuredProjects = projects.filter((p) => p.featured);
  const displayFeatured =
    featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 5);
  const livingTransform =
    projects.find((p) => p.beforeImage && p.afterImage) ?? PROJECTS[0];

  return (
    <div className="relative">
      <GlossaryBackdrop />
      {/* 1. Scroll-Driven Architectural Film & Bespoke Interior Study Hero */}
      <StoneHouseScrollHero
        studioName={settings.name}
        tagline={settings.tagline}
      />

      {/* 2. Architectural Manifesto Band */}
      <section className="py-24 sm:py-32 bg-transparent">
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
                    {BRAND.name} is a {settings.location} interior design studio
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
                      className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase font-semibold text-[#131313] border-b-2 border-[#6366F1]/45 pb-1 hover:text-[#6366F1] hover:border-[#6366F1] transition-colors"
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

      {/* 3. Selected Concepts Editorial Index */}
      <section className="py-24 sm:py-32 bg-white/15 backdrop-blur-[2px] border-y border-[#131313]/10">
        <div className="max-w-7xl mx-auto px-6 space-y-14">
          <Reveal>
            <div className="space-y-3">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                02 / Selected Concepts
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl text-[#131313]">
                Featured spaces
              </h2>
            </div>
          </Reveal>

          <EditorialProjectIndex projects={displayFeatured} />
        </div>
      </section>

      {/* 4. Interactive Before / After Slider */}
      {livingTransform?.beforeImage && livingTransform?.afterImage && (
        <section className="py-24 sm:py-32 bg-transparent">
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
      <section className="py-24 sm:py-32 bg-white/15 backdrop-blur-[2px] border-t border-[#141210]/10">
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
                className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase font-semibold text-[#131313] border-b-2 border-[#6366F1]/45 pb-1 hover:text-[#6366F1] hover:border-[#6366F1] transition-colors self-start md:self-auto"
              >
                Explore Services &amp; Broker Partnership
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, idx) => (
              <StaggerItem key={service.number} index={idx}>
                <FloatingGlassBox className="h-full" innerClassName="p-6 space-y-3">
                  <span className="text-xs tracking-[0.2em] text-[#C6A464] font-semibold">
                    {service.number}
                  </span>
                  <h3 className="font-heading text-2xl text-[#141210] group-hover:text-[#6366F1] transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#5A554E] leading-relaxed">
                    {service.summary}
                  </p>
                </FloatingGlassBox>
              </StaggerItem>
            ))}
          </div>
        </div>
      </section>

      <CustomSectionsBlock page="home" />

      {/* 6. Obsidian Glass Enquiry CTA */}
      <section className="py-24 sm:py-32 bg-[#0D0C0A]/90 backdrop-blur-2xl text-[#F5F4F0] border-t border-white/10">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-7">
          <Reveal>
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#C6A464]">
              {settings.tagline}
            </p>
            <h2 className="font-heading text-5xl sm:text-6xl lg:text-7xl text-[#F5F4F0] mt-3">
              Let&apos;s shape your space.
            </h2>
            <p className="text-sm sm:text-base text-[#F5F4F0]/75 max-w-2xl mx-auto leading-relaxed mt-5">
              Tell us about your residential or commercial project in{" "}
              {settings.location}. We begin every conversation with active
              listening and transparent estimates.
            </p>
            <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/15 backdrop-blur-xl border border-white/25 text-[#F5F4F0] px-7 py-3.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1]/85 hover:border-[#6366F1] transition-colors"
              >
                Start an Enquiry
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/5 backdrop-blur-xl border border-white/25 text-[#F5F4F0] px-7 py-3.5 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1]/85 hover:border-[#6366F1] transition-colors"
              >
                WhatsApp {settings.whatsappDisplay}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function HomeLoadingFallback() {
  return (
    <div className="relative min-h-screen bg-[#11100d] overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://cdn.21st.dev/assets/mirror/95/95c4186c76ab5d51e83e0c8ba312f095ef5d0e01e452a775752bd717fe8a4108.webp"
        alt="Gruham Spaces & Design"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        decoding="sync"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-[#11100d]/60" />
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5 text-[#f5efe6]">
        <span className="text-[11px] font-medium tracking-[0.22em] uppercase opacity-85">
          {BRAND.name}
        </span>
        <span className="w-px h-6 bg-gradient-to-b from-[#f5efe6]/80 to-transparent animate-pulse" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeLoadingFallback />}>
      <LiveHomeContent />
    </Suspense>
  );
}
