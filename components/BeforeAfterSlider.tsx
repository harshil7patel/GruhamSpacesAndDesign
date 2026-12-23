"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";
import { FloatingGlassBox } from "@/components/FloatingGlassBox";

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Before",
  afterLabel = "After",
  alt,
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  alt: string;
}) {
  const [position, setPosition] = useState(50);
  const [hasInteracted, setHasInteracted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
    if (!hasInteracted) setHasInteracted(true);
  };

  return (
    <FloatingGlassBox className="p-2 sm:p-2.5" innerClassName="border-white/75">
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label={`Before and after comparison for ${alt}`}
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(position)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.max(4, p - 4));
          if (e.key === "ArrowRight") setPosition((p) => Math.min(96, p + 4));
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current || e.buttons === 1) {
            updateFromClientX(e.clientX);
          }
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-[1656/1160] max-h-[76vh] mx-auto w-full overflow-hidden rounded-2xl bg-[#131313] select-none touch-none cursor-ew-resize focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
      >
        {/* After image (full background) */}
        <Image
          src={afterSrc}
          alt={`${alt} — ${afterLabel}`}
          fill
          sizes="(max-width: 1200px) 100vw, 1152px"
          className="object-cover pointer-events-none"
        />

        {/* Before image (clipped) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={beforeSrc}
            alt={`${alt} — ${beforeLabel}`}
            fill
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="object-cover"
          />
        </div>

        {/* Bottom frosted-glass labels (clear of top-right MENU button) */}
        <span className="absolute bottom-4 left-4 rounded-full bg-[#131313]/65 backdrop-blur-xl border border-white/20 text-[#F5F5F5] px-4 py-1.5 text-[10px] tracking-[0.2em] uppercase pointer-events-none">
          {beforeLabel}
        </span>
        <span className="absolute bottom-4 right-4 rounded-full bg-[#6366F1]/85 backdrop-blur-xl border border-white/25 text-white px-4 py-1.5 text-[10px] tracking-[0.2em] uppercase font-medium pointer-events-none">
          {afterLabel}
        </span>

        {!hasInteracted && (
          <span className="hidden sm:inline-block absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-[#131313]/55 backdrop-blur-xl border border-white/20 text-white/90 px-4 py-1 text-[10px] tracking-[0.18em] uppercase pointer-events-none">
            Drag to compare
          </span>
        )}

        {/* Glassmorphic divider line & handle */}
        <div
          className="absolute inset-y-0 w-[2px] bg-white/85 shadow-[0_0_16px_rgba(255,255,255,0.6)] pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#131313]/70 backdrop-blur-xl border border-white/60 text-white flex items-center justify-center shadow-2xl">
            <MoveHorizontal className="w-4 h-4 text-white" />
          </div>
        </div>
      </div>
    </FloatingGlassBox>
  );
}
