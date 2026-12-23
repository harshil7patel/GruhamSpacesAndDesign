"use client";

import { motion, useReducedMotion } from "framer-motion";

export function GlossaryBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 opacity-[0.11]"
      style={{
        backgroundImage: "radial-gradient(#131313 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }}
    />
  );
}

export function GlossaryTicker({ words }: { words: string[] }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="border-y border-[#131313]/15 bg-white/45 backdrop-blur-md py-3.5 overflow-hidden select-none">
      <motion.div
        animate={shouldReduceMotion ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        className="flex items-center gap-10 whitespace-nowrap w-max"
      >
        {[...words, ...words].map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="font-mono text-xs tracking-[0.22em] uppercase text-[#131313]/80 inline-flex items-center gap-10"
          >
            <span>{word}</span>
            <span className="text-[#6366F1]">◆</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
