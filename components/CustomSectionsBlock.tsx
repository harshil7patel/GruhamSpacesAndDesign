import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { getLiveCustomSections, CustomSectionItem } from "@/lib/live-data";
import { safeHref } from "@/lib/utils";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";
import { Reveal } from "@/components/MotionPrimitives";

export async function CustomSectionsBlock({
  page,
}: {
  page: CustomSectionItem["page"];
}) {
  await connection();
  const sections = await getLiveCustomSections(page);
  if (sections.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
      {sections.map((sec) => (
        <Reveal key={sec.id}>
          <FloatingGlassBox innerClassName="p-8 sm:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div
                className={
                  sec.image_url ? "lg:col-span-7 space-y-4" : "lg:col-span-12 space-y-4"
                }
              >
                {sec.eyebrow && (
                  <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#6366F1] font-semibold">
                    {sec.eyebrow}
                  </p>
                )}
                <h2 className="font-heading text-3xl sm:text-5xl text-[#131313] leading-[0.98]">
                  {sec.title}
                </h2>
                {sec.body && (
                  <p className="text-sm sm:text-base text-[#525252] leading-relaxed whitespace-pre-line max-w-3xl">
                    {sec.body}
                  </p>
                )}
                {sec.cta_label && sec.cta_href && (
                  <div className="pt-2">
                    <Link
                      href={safeHref(sec.cta_href)}
                      className="inline-flex items-center gap-2 rounded-t-xl rounded-b-md bg-[#131313]/85 backdrop-blur-xl border border-white/20 text-[#F5F5F5] px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#6366F1] transition-colors"
                    >
                      {sec.cta_label}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>

              {sec.image_url && (
                <div className="lg:col-span-5">
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/60 bg-[#E5E5E5] shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sec.image_url}
                      alt={sec.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </FloatingGlassBox>
        </Reveal>
      ))}
    </div>
  );
}
