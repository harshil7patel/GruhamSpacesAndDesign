"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ProjectPhotoCarousel({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  const total = images.length;
  if (total === 0) return null;

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#E5E5E5] border border-white/60 shadow-xl">
        <Image
          src={images[index]}
          alt={`${title} — Photo ${index + 1}`}
          fill
          priority={index === 0}
          sizes="(max-width: 1200px) 100vw, 1152px"
          className="object-cover transition-all duration-500"
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-t-xl rounded-b-md bg-[#131313]/55 backdrop-blur-xl border border-white/25 text-white flex items-center justify-center hover:bg-[#6366F1]/85 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-t-xl rounded-b-md bg-[#131313]/55 backdrop-blur-xl border border-white/25 text-white flex items-center justify-center hover:bg-[#6366F1]/85 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <span className="absolute bottom-4 right-4 rounded-full bg-[#131313]/65 backdrop-blur-xl border border-white/20 text-white px-3.5 py-1 text-[11px] tracking-[0.18em] uppercase">
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {images.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setIndex(idx)}
              className={`relative w-24 sm:w-28 aspect-[16/10] shrink-0 rounded-xl overflow-hidden transition-opacity ${
                idx === index
                  ? "opacity-100"
                  : "border border-white/60 opacity-60 hover:opacity-100"
              }`}
            >
              {idx === index && (
                <motion.span
                  layoutId="carousel-thumb-ring"
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="pointer-events-none absolute inset-0 z-10 rounded-xl ring-2 ring-[#6366F1] border-2 border-[#6366F1]"
                />
              )}
              <Image
                src={url}
                alt={`${title} thumbnail ${idx + 1}`}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
