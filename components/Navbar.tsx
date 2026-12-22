"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { BRAND } from "@/lib/site-data";

const LEFT_LINKS = [
  { href: "/", label: "Home" },
  { href: "/studio", label: "Studio" },
  { href: "/projects", label: "Projects" },
];

const RIGHT_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none"
    >
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-between gap-4 rounded-full bg-[#F5F4F0]/90 backdrop-blur-xl border border-[#141210]/10 px-4 sm:px-6 py-2.5 shadow-[0_8px_30px_rgb(13,12,10,0.08)]"
        >
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-full text-[#141210] hover:bg-[#141210]/5 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Left desktop links */}
          <div className="hidden lg:flex items-center gap-7">
            {LEFT_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  isActive(link.href)
                    ? "text-[#2546F0] font-semibold"
                    : "text-[#141210]/70 hover:text-[#141210]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Center logo (exact logo.png, never redrawn) */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              href="/"
              className="flex items-center justify-center shrink-0"
              aria-label={BRAND.name}
            >
              <Image
                src={BRAND.logoPath}
                alt={BRAND.name}
                width={136}
                height={46}
                priority
                className="h-9 sm:h-11 w-auto object-contain mix-blend-multiply"
              />
            </Link>
          </motion.div>

          {/* Right desktop links + Enquire CTA */}
          <div className="hidden lg:flex items-center gap-7">
            {RIGHT_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  isActive(link.href)
                    ? "text-[#2546F0] font-semibold"
                    : "text-[#141210]/70 hover:text-[#141210]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="rounded-full bg-[#0D0C0A] text-[#F5F4F0] px-5 py-2 text-[11px] tracking-[0.16em] uppercase hover:bg-[#2546F0] transition-colors"
            >
              Enquire
            </Link>
          </div>

          {/* Mobile quick Enquire button */}
          <Link
            href="/contact"
            className="lg:hidden rounded-full bg-[#0D0C0A] text-[#F5F4F0] px-3.5 py-1.5 text-[11px] tracking-[0.14em] uppercase"
          >
            Enquire
          </Link>
        </nav>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="lg:hidden mt-2 rounded-2xl bg-[#F5F4F0]/95 backdrop-blur-xl border border-[#141210]/10 p-5 shadow-xl">
            <div className="flex flex-col gap-3">
              {[...LEFT_LINKS, ...RIGHT_LINKS].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-2 text-sm tracking-[0.16em] uppercase border-b border-[#141210]/10 last:border-b-0 ${
                    isActive(link.href)
                      ? "text-[#2546F0] font-semibold"
                      : "text-[#141210]/80"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.header>
  );
}
