"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";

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
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  return (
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
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) updateFromClientX(e.clientX);
      }}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#141210] select-none cursor-ew-resize border border-[#141210]/15 focus:outline-none focus:ring-2 focus:ring-[#C6A464]"
    >
      {/* After image (full background) */}
      <Image
        src={afterSrc}
        alt={`${alt} — ${afterLabel}`}
        fill
        sizes="(max-width: 1200px) 100vw, 1100px"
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
          sizes="(max-width: 1200px) 100vw, 1100px"
          className="object-cover"
        />
      </div>

      {/* Labels */}
      <span className="absolute top-4 left-4 rounded-full bg-[#0D0C0A]/80 backdrop-blur-md text-[#F5F4F0] px-3.5 py-1 text-[10px] tracking-[0.18em] uppercase pointer-events-none">
        {beforeLabel}
      </span>
      <span className="absolute top-4 right-4 rounded-full bg-[#C6A464] text-[#0D0C0A] px-3.5 py-1 text-[10px] tracking-[0.18em] uppercase font-semibold pointer-events-none">
        {afterLabel}
      </span>

      {/* Divider line & handle */}
      <div
        className="absolute inset-y-0 w-px bg-[#F5F4F0]/90 pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0D0C0A]/90 border border-[#C6A464] text-[#F5F4F0] flex items-center justify-center shadow-lg">
          <MoveHorizontal className="w-4 h-4 text-[#C6A464]" />
        </div>
      </div>
    </div>
  );
}
