import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BRAND, PROCESS_STEPS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Design philosophy, 7-step process, materials guidance, and how Gruham Spaces & Design works with clients in Vadodara.",
};

const PHILOSOPHY = [
  {
    number: "01",
    title: "Personal first",
    desc: "Every plan begins with your routines, priorities and taste.",
  },
  {
    number: "02",
    title: "Purpose in every detail",
    desc: "Layouts, lighting and storage work together—not as afterthoughts.",
  },
  {
    number: "03",
    title: "Warm, lasting expression",
    desc: "Balanced materials and quiet character create rooms that endure.",
  },
];

const MATERIALS = [
  {
    title: "Substrates",
    items: "Plywood, MDF and HDHMR—subject to specification.",
    image: "/images/studio/wardrobe-atelier.jpg",
  },
  {
    title: "Surface Finishes",
    items: "Laminates, veneer and acrylic finishes.",
    image: "/images/studio/tv-architectural.jpg",
  },
  {
    title: "Details & Accents",
    items: "Hardware, stone, tile, glass, fabrics and lighting.",
    image: "/images/studio/living-warm-real.jpg",
  },
];

const CLIENT_WORKFLOW = [
  "Listen actively to your needs",
  "Present ideas with clear visuals",
  "Share transparent estimates",
  "Document approvals at each stage",
  "Communicate progress regularly",
  "Discuss after-sales support as agreed",
];

const QUOTATION_POINTS = [
  {
    number: "01",
    title: "Scope",
    desc: "Defined deliverables and item-wise estimates.",
  },
  {
    number: "02",
    title: "Specifications",
    desc: "Materials detailed; exclusions clearly noted.",
  },
  {
    number: "03",
    title: "Execution",
    desc: "Labour and installation included where applicable.",
  },
  {
    number: "04",
    title: "Milestones",
    desc: "Payment stages and timeline overview.",
  },
  {
    number: "05",
    title: "Changes",
    desc: "A documented approval process before variation.",
  },
];

export default function StudioPage() {
  return (
    <div className="pt-28 sm:pt-36 bg-transparent text-[#141210]">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-6 pb-16 sm:pb-20">
        <div className="max-w-3xl space-y-5">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#2546F0] font-semibold">
            The Studio · {BRAND.location}
          </p>
          <h1 className="font-heading text-5xl sm:text-6xl text-[#141210] leading-[1.05]">
            Beauty performs best when it is grounded in everyday life.
          </h1>
          <p className="text-base text-[#5B4742] leading-relaxed">
            At {BRAND.name}, our studio brings together thoughtful planning,
            practical detailing and a warm contemporary point of view—from first
            conversation to resolved design direction.
          </p>
        </div>
      </section>

      {/* Design Philosophy */}
      <section className="py-16 sm:py-24 bg-[#EBEAE2]/60 border-y border-[#2F1C18]/10">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.22em] uppercase text-[#837C48] font-medium">
              Design Philosophy
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl text-[#2F1C18]">
              Three principles that guide every space
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PHILOSOPHY.map((item) => (
              <div
                key={item.number}
                className="bg-white/55 backdrop-blur-xl rounded-2xl p-8 border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] space-y-3"
              >
                <span className="text-xs tracking-[0.2em] text-[#B8A24C] font-semibold">
                  {item.number}
                </span>
                <h3 className="font-heading text-3xl text-[#2F1C18]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5B4742] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7-Step Design Process */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs tracking-[0.22em] uppercase text-[#837C48] font-medium">
              Our Design Process
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl text-[#2F1C18]">
              A clear, collaborative path
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white/55 backdrop-blur-xl border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] p-6 space-y-3"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#2F1C18] text-[#F3F3EE] text-xs font-medium">
                  {item.step}
                </span>
                <h3 className="font-heading text-2xl text-[#2F1C18]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5B4742] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Materials & Finishes */}
      <section className="py-20 sm:py-28 bg-[#0D0C0A] text-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#C6A464]">
                Materials & Finishes
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl text-[#F5F4F0]">
                Materials make the mood.
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm text-[#F3F3EE]/75 leading-relaxed">
              Final specifications depend on the approved design, budget,
              product availability and client sign-off.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {MATERIALS.map((mat) => (
              <div
                key={mat.title}
                className="rounded-2xl overflow-hidden bg-[#F3F3EE]/5 border border-[#F3F3EE]/15"
              >
                <div className="relative aspect-[3/2]">
                  <Image
                    src={mat.image}
                    alt={mat.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="font-heading text-2xl text-[#F3F3EE]">
                    {mat.title}
                  </h3>
                  <p className="text-sm text-[#F3F3EE]/80 leading-relaxed">
                    {mat.items}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How We Work & Quotation */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.22em] uppercase text-[#837C48] font-medium">
                How We Work with Clients
              </p>
              <h2 className="font-heading text-4xl text-[#2F1C18]">
                Straightforward at every step
              </h2>
            </div>

            <ul className="space-y-4">
              {CLIENT_WORKFLOW.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3.5 text-base text-[#2F1C18]"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#837C48]/15 text-[#837C48] shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#2F1C18]/10">
              <Image
                src="/images/studio/commercial-atelier.jpg"
                alt="Client collaboration and interior planning concept"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-white/55 backdrop-blur-xl rounded-2xl p-8 sm:p-10 border border-white/60 shadow-[0_8px_32px_rgba(19,19,19,0.06)] space-y-6">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.22em] uppercase text-[#837C48] font-medium">
                Project Planning & Quotation
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl text-[#2F1C18]">
                Clarity before execution
              </h2>
            </div>

            <div className="divide-y divide-[#2F1C18]/10">
              {QUOTATION_POINTS.map((q) => (
                <div key={q.number} className="py-4 flex gap-4">
                  <span className="text-xs tracking-[0.2em] text-[#B8A24C] font-semibold pt-1">
                    {q.number}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-heading text-2xl text-[#2F1C18]">
                      {q.title}
                    </h3>
                    <p className="text-sm text-[#5B4742]">{q.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#131313]/80 backdrop-blur-xl border border-white/20 text-[#F5F5F5] px-6 py-3 text-xs tracking-[0.16em] uppercase hover:bg-[#6366F1]/85 transition-colors"
              >
                Book a Consultation
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
