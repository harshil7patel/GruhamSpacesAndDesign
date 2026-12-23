"use client";

import { useEffect, useState } from "react";
import { AnimatedLoadingSvgTextShimmer } from "@/components/ui/animated-loading-svg-text-shimmer";

export function SitePreloader() {
  const [phase, setPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    let minElapsed = false;
    let pageLoaded = document.readyState === "complete";
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;

    const tryDismiss = () => {
      if (!minElapsed || !pageLoaded) return;
      setPhase("fading");
      fadeTimer = setTimeout(() => setPhase("done"), 400);
    };

    const minTimer = setTimeout(() => {
      minElapsed = true;
      tryDismiss();
    }, 900);

    const maxTimer = setTimeout(() => {
      pageLoaded = true;
      minElapsed = true;
      tryDismiss();
    }, 2200);

    const onLoad = () => {
      pageLoaded = true;
      tryDismiss();
    };

    if (!pageLoaded) {
      window.addEventListener("load", onLoad, { once: true });
    }

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden={phase === "fading"}
      className={`fixed inset-0 z-[95] flex items-center justify-center bg-black transition-opacity duration-400 ease-out ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <AnimatedLoadingSvgTextShimmer text="Cooking" />
    </div>
  );
}
