import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Check } from "lucide-react";
import { VALUES } from "@/lib/site-data";
import { getLiveSiteSettings } from "@/lib/live-data";
import { GlossaryBackdrop } from "@/components/GlossaryShell";
import { CustomSectionsBlock } from "@/components/CustomSectionsBlock";
import { Reveal, StaggerItem } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Gruham Spaces & Design — our story, mission, vision, values and commitments in Vadodara, Gujarat.",
};

async function LiveAboutContent() {
  await connection();
  const settings = await getLiveSiteSettings();

  return (
    <div className="pt-28 sm:pt-36 pb-24 relative">
      <GlossaryBackdrop />
      <div className="max-w-7xl mx-auto px-6 pb-12">
        {/* Story */}
        <Reveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                [ About Us · {settings.location} ]
              </p>
              <h1 className="font-heading text-5xl sm:text-7xl text-[#131313] leading-[0.95]">
                {settings.aboutHeading}
              </h1>
              <p className="text-base text-[#525252] leading-relaxed">
                {settings.aboutStory1}
              </p>
              <p className="text-base text-[#525252] leading-relaxed">
                {settings.aboutStory2}
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/60 bg-[#E9E7E0] shadow-xl">
                <Image
                  src="/images/studio/hero-lounge.jpg"
                  alt="Gruham Spaces & Design — Interior concept"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-[#0D0C0A]/85 text-[#F5F4F0] px-3 py-1 text-[10px] tracking-[0.16em] uppercase">
                  Design concept
                </span>
              </div>
            </div>
          </section>
        </Reveal>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-6 space-y-20">

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#0D0C0A]/85 backdrop-blur-2xl border border-white/15 text-[#F5F4F0] rounded-2xl p-8 sm:p-10 space-y-4 shadow-xl">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#C6A464]">
              Our Mission
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl text-[#F5F4F0]">
              {settings.mission}
            </h2>
          </div>

          <div className="bg-white/55 backdrop-blur-xl text-[#141210] rounded-2xl p-8 sm:p-10 border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] space-y-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#2546F0] font-semibold">
              Our Vision
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl text-[#141210]">
              {settings.vision}
            </h2>
          </div>
        </section>

        {/* Core Values */}
        <section className="space-y-10">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.22em] uppercase text-[#837C48] font-medium">
              Our Values
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl text-[#2F1C18]">
              What guides our work
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {VALUES.map((val, idx) => (
              <StaggerItem key={val.number} index={idx}>
                <div className="group h-full bg-white/55 backdrop-blur-xl rounded-2xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] hover:border-[#6366F1]/50 transition-all space-y-3">
                  <span className="font-mono text-xs tracking-[0.2em] text-[#6366F1] font-semibold">
                    [{val.number}]
                  </span>
                  <h3 className="font-heading text-2xl text-[#131313] group-hover:text-[#6366F1] transition-colors">
                    {val.title}
                  </h3>
                  <p className="text-sm text-[#525252] leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-white/55 backdrop-blur-xl rounded-2xl p-8 sm:p-12 border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs tracking-[0.22em] uppercase text-[#837C48] font-medium">
              Why Choose {settings.name}
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl text-[#2F1C18]">
              Our commitments to every conversation and every considered space
            </h2>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <ul className="space-y-3">
              {settings.commitments.map((item) => (
                <li key={item} className="flex items-center gap-3 text-base text-[#2F1C18]">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#837C48]/15 text-[#837C48] shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-[#131313]/80 backdrop-blur-xl border border-white/20 text-[#F5F5F5] px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1]/85 transition-colors"
              >
                Talk to Us
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <CustomSectionsBlock page="about" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LiveAboutContent />
    </Suspense>
  );
}
