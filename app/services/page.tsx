import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { ArrowRight, Check } from "lucide-react";
import { BRAND } from "@/lib/site-data";
import { getLiveServices, getLiveSiteSettings } from "@/lib/live-data";
import { GlossaryBackdrop } from "@/components/GlossaryShell";
import { CustomSectionsBlock } from "@/components/CustomSectionsBlock";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";
import { Reveal, StaggerItem } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Residential interiors, commercial interiors, 2D & 3D visualisation, space planning, custom furniture, material guidance, estimation and project coordination in Vadodara.",
};

const BROKER_BENEFITS = [
  "Complimentary initial consultation for referred buyers",
  "Coordinated site visits subject to availability",
  "Prompt follow-up communication",
  "Shareable portfolio PDF for easy client presentation",
  "Clear contact person assigned for smooth coordination",
  "Status updates provided with client consent",
];

const BROKER_STEPS = [
  "Obtain buyer permission to share details",
  `Introduce ${BRAND.name} to the client`,
  `${BRAND.name} contacts buyer directly to discuss requirements and scope`,
  "Project proposal shared directly with buyer",
  "Referral reward provided if mutually agreed in writing and after agreed payment milestone",
];

async function LiveServicesContent() {
  await connection();
  const [services, settings] = await Promise.all([
    getLiveServices(),
    getLiveSiteSettings(),
  ]);

  return (
    <div className="pt-28 sm:pt-36 pb-24 relative">
      <GlossaryBackdrop />
      <div className="max-w-7xl mx-auto px-6 pb-12">
        {/* Header */}
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                [ Services · {settings.location} ]
              </p>
              <h1 className="font-heading text-5xl sm:text-7xl text-[#131313] leading-[0.95]">
                Thoughtful interiors, planned from concept to coordination.
              </h1>
              <p className="text-base text-[#525252] leading-relaxed max-w-2xl">
                Whether you are shaping a residence or a commercial space, our
                services cover every stage—from AutoCAD 2D drawings and 3D
                visualisation to material guidance, estimation and site-aligned
                coordination.
              </p>
            </div>
            <div className="lg:col-span-5">
              <FloatingGlassBox>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#E9E7E0]">
                  <Image
                    src="/images/studio/commercial-atelier.jpg"
                    alt="2D and 3D interior design capabilities"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#0D0C0A]/85 text-[#F5F4F0] px-3 py-1 text-[10px] tracking-[0.16em] uppercase">
                    Design concept
                  </span>
                </div>
              </FloatingGlassBox>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-6 space-y-20">
        {/* 8 Core Services */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service, idx) => (
            <StaggerItem key={service.number} index={idx}>
              <FloatingGlassBox className="h-full" innerClassName="p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.2em] text-[#6366F1] font-semibold">
                    [{service.number}]
                  </span>
                </div>
                <h2 className="font-heading text-3xl text-[#131313] group-hover:text-[#6366F1] transition-colors">
                  {service.title}
                </h2>
                <p className="text-sm sm:text-base text-[#525252] leading-relaxed">
                  {service.summary}
                </p>
                <ul className="pt-2 space-y-2 border-t border-[#131313]/10">
                  {service.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-center gap-2.5 text-sm text-[#131313]/85"
                    >
                      <Check className="w-4 h-4 text-[#6366F1] shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </FloatingGlassBox>
            </StaggerItem>
          ))}
        </section>

        {/* Property Broker Partnership (from Broker Brochure PDF) */}
        <FloatingGlassBox
          tone="dark"
          hoverLift={false}
          innerClassName="p-8 sm:p-12 lg:p-14 space-y-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#C6A464]">
                Property Broker Partnership
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl text-[#F3F3EE]">
                Your clients find their home. We help them imagine what it can
                become.
              </h2>
              <p className="text-sm text-[#F3F3EE]/80 leading-relaxed">
                Brokers help clients find their dream home. {BRAND.name}{" "}
                supports with expert interior planning, personalised layouts,
                open budget discussions and thoughtful material selections.
              </p>

              <ul className="pt-2 space-y-2.5">
                {BROKER_BENEFITS.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2.5 text-sm text-[#F3F3EE]/85"
                  >
                    <Check className="w-4 h-4 text-[#B8A24C] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 bg-[#F3F3EE]/5 rounded-2xl p-6 sm:p-8 border border-[#F3F3EE]/15 space-y-5">
              <h3 className="font-heading text-2xl sm:text-3xl text-[#F3F3EE]">
                Simple, transparent referral partnership
              </h3>
              <ol className="space-y-3.5">
                {BROKER_STEPS.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-[#F3F3EE]/85">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#B8A24C] text-[#2F1C18] text-xs font-semibold shrink-0">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="text-xs text-[#F3F3EE]/60 pt-2">
                No fixed commission is promised unless separately agreed in
                writing.
              </p>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-white/15 backdrop-blur-xl border border-white/25 text-[#F5F5F5] px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1]/80 transition-colors"
                >
                  Explore a Partnership
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </FloatingGlassBox>
      </div>

      <CustomSectionsBlock page="services" />
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LiveServicesContent />
    </Suspense>
  );
}
