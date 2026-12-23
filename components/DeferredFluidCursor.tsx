"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const FluidCursor = dynamic(
  () => import("@/components/ui/fancy-fluid-cursor").then((m) => m.FluidCursor),
  { ssr: false }
);

export function DeferredFluidCursor() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isReduced || isTouch) return;

    let done = false;
    const enable = () => {
      if (done) return;
      done = true;
      setReady(true);
    };

    const onFirstMove = () => enable();
    window.addEventListener("pointermove", onFirstMove, { once: true, passive: true });

    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(enable, { timeout: 1800 });
    } else {
      timerId = setTimeout(enable, 1500);
    }

    return () => {
      window.removeEventListener("pointermove", onFirstMove);
      if (idleId !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, []);

  if (!ready) return null;

  return (
    <FluidCursor
      contained={false}
      fluidColors={["#6366f1", "#c6a464", "#818cf8", "#4f46e5"]}
      colorIntensity={0.03}
      splatRadius={0.12}
      densityDissipation={9.5}
      velocityDissipation={3.2}
      className="opacity-35"
      transparent
    />
  );
}
