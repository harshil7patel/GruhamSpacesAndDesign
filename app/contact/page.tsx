import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ContactForm } from "@/components/ContactForm";
import { getLiveSiteSettings } from "@/lib/live-data";
import { GlossaryBackdrop } from "@/components/GlossaryShell";
import { CustomSectionsBlock } from "@/components/CustomSectionsBlock";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";
import { Reveal } from "@/components/MotionPrimitives";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Gruham Spaces & Design in Vadodara, Gujarat. Call, WhatsApp, email, or send an enquiry for residential and commercial interiors.",
};

async function LiveContactContent() {
  await connection();
  const settings = await getLiveSiteSettings();

  return (
    <div className="pt-28 sm:pt-36 pb-24 relative">
      <GlossaryBackdrop />
      <div className="max-w-7xl mx-auto px-6 pb-12">
        <Reveal>
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
              [ Contact · {settings.location} ]
            </p>
            <h1 className="font-heading text-5xl sm:text-7xl text-[#131313] leading-[0.95]">
              {settings.contactHeading}
            </h1>
            <p className="text-base text-[#525252] leading-relaxed">
              {settings.contactSubtitle}
            </p>
          </div>
        </Reveal>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-6 space-y-14">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          {/* Direct Contact Details */}
          <div className="lg:col-span-5 space-y-5">
            <FloatingGlassBox tone="dark" innerClassName="p-8 space-y-6">
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#C6A464]">
                Direct Channels
              </p>

              <div className="space-y-4">
                <a
                  href={`tel:${settings.phoneRaw}`}
                  className="flex items-start gap-3.5 group"
                >
                  <Phone className="w-5 h-5 text-[#B8A24C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.14em] uppercase text-[#F3F3EE]/60">
                      Call Us
                    </p>
                    <p className="text-base text-[#F3F3EE] group-hover:text-[#B8A24C] transition-colors">
                      {settings.whatsappDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3.5 group"
                >
                  <MessageCircle className="w-5 h-5 text-[#B8A24C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.14em] uppercase text-[#F3F3EE]/60">
                      WhatsApp
                    </p>
                    <p className="text-base text-[#F3F3EE] group-hover:text-[#B8A24C] transition-colors">
                      {settings.whatsappDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-3.5 group"
                >
                  <Mail className="w-5 h-5 text-[#B8A24C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.14em] uppercase text-[#F3F3EE]/60">
                      Email
                    </p>
                    <p className="text-base text-[#F3F3EE] group-hover:text-[#B8A24C] transition-colors">
                      {settings.email}
                    </p>
                  </div>
                </a>

                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3.5 group"
                >
                  <InstagramIcon className="w-5 h-5 text-[#B8A24C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.14em] uppercase text-[#F3F3EE]/60">
                      Instagram
                    </p>
                    <p className="text-base text-[#F3F3EE] group-hover:text-[#B8A24C] transition-colors">
                      {settings.instagramHandle}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#B8A24C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.14em] uppercase text-[#F3F3EE]/60">
                      Studio Location
                    </p>
                    <p className="text-base text-[#F3F3EE]">{settings.location}</p>
                  </div>
                </div>
              </div>
            </FloatingGlassBox>
          </div>
        </div>
      </div>

      <CustomSectionsBlock page="contact" />
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LiveContactContent />
    </Suspense>
  );
}
