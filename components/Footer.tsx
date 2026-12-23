"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/site-data";
import type { LiveSiteSettings } from "@/lib/live-data";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";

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

export function Footer({ settings }: { settings?: LiveSiteSettings }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/projects")) return null;

  const tagline = settings?.tagline ?? BRAND.tagline;
  const name = settings?.name ?? BRAND.name;
  const location = settings?.location ?? BRAND.location;
  const phoneDisplay = settings?.phoneDisplay ?? BRAND.phoneDisplay;
  const phoneRaw = settings?.phoneRaw ?? BRAND.phoneRaw;
  const email = settings?.email ?? BRAND.email;
  const instagramHandle = settings?.instagramHandle ?? BRAND.instagramHandle;
  const instagramUrl = settings?.instagramUrl ?? BRAND.instagramUrl;
  const footerBio =
    settings?.footerBio ??
    `Residential and commercial interior architecture in ${location}, shaped around real needs, context and budget.`;
  const copyrightText =
    settings?.copyrightText ?? `© 2026 ${name}. All rights reserved.`;

  return (
    <footer className="relative bg-[#0D0C0A]/75 backdrop-blur-2xl text-[#F5F4F0] pt-20 pb-12 border-t border-white/15 shadow-[0_-10px_40px_rgba(0,0,0,0.12)]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/15">
          {/* Oversized editorial brand block */}
          <div className="md:col-span-6 space-y-5">
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#a5b4fc]">
              {tagline}
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl leading-[1.02] text-[#F5F4F0]">
              {name}
            </h2>
            <p className="text-sm text-[#F5F4F0]/65 max-w-md leading-relaxed">
              {footerBio}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#a5b4fc]">
              Index
            </p>
            <ul className="space-y-2.5 text-sm text-[#F5F4F0]/75">
              {[
                { href: "/", label: "Home" },
                { href: "/studio", label: "Studio" },
                { href: "/projects", label: "Projects" },
                { href: "/services", label: "Services" },
                { href: "/about", label: "About Us" },
                { href: "/contact", label: "Contact" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 hover:text-[#C6A464] transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-3 space-y-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#a5b4fc]">
              Connect
            </p>
            <ul className="space-y-3 text-sm text-[#F5F4F0]/75">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#a5b4fc] shrink-0" />
                <span>{location}</span>
              </li>
              <li>
                <a
                  href={`tel:${phoneRaw}`}
                  className="flex items-center gap-2.5 hover:text-[#F5F4F0] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#a5b4fc] shrink-0" />
                  <span>{phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-2.5 hover:text-[#F5F4F0] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#a5b4fc] shrink-0" />
                  <span>{email}</span>
                </a>
              </li>
              <li>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-[#F5F4F0] transition-colors"
                >
                  <InstagramIcon className="w-4 h-4 text-[#a5b4fc] shrink-0" />
                  <span>{instagramHandle}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 sm:pr-36 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F5F4F0]/55">
          <p>{copyrightText}</p>
        </div>
      </div>
    </footer>
  );
}
