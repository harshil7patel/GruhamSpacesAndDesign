"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { BRAND } from "@/lib/site-data";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
}

const MENU_ITEMS = [
  { href: "/", label: "Home", shape: "1" },
  { href: "/studio", label: "Studio", shape: "2" },
  { href: "/projects", label: "Projects", shape: "3" },
  { href: "/services", label: "Services", shape: "4", fade: true },
  { href: "/about", label: "About us", shape: "5" },
  { href: "/contact", label: "Contact us", shape: "1" },
];

export function Component({
  tagline,
  phoneDisplay,
  phoneRaw,
}: {
  tagline?: string;
  phoneDisplay?: string;
  phoneRaw?: string;
} = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const hasMountedRef = useRef(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Initial Setup & Hover Effects
  useEffect(() => {
    if (!containerRef.current) return;

    try {
      if (!gsap.parseEase("main")) {
        CustomEase.create("main", "0.65, 0.01, 0.05, 0.99");
        gsap.defaults({ ease: "main", duration: 0.7 });
      }
    } catch {
      gsap.defaults({ ease: "power2.out", duration: 0.7 });
    }

    const ctx = gsap.context(() => {
      const arrowLine = document.querySelector(".arrow-line");
      if (arrowLine) {
        const pathLength = (arrowLine as SVGPathElement).getTotalLength();
        gsap.set(arrowLine, { strokeDasharray: pathLength, strokeDashoffset: pathLength });
        const arrowTl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
        arrowTl
          .to(arrowLine, { strokeDashoffset: 0, duration: 1, ease: "power2.out" })
          .to({}, { duration: 1.2 })
          .to(arrowLine, { strokeDashoffset: -pathLength, duration: 0.6, ease: "power2.in" })
          .set(arrowLine, { strokeDashoffset: pathLength });
      }

      // 3D Cube Cursor Motion on MENU + button and menu links
      const cubeTargets = containerRef.current!.querySelectorAll<HTMLElement>(
        ".nav-close-btn, .nav-link"
      );
      cubeTargets.forEach((target) => {
        const isBtn = target.classList.contains("nav-close-btn");
        const maxDeg = isBtn ? 16 : 6;
        const maxShift = isBtn ? 5 : 4;

        const qRotX = gsap.quickTo(target, "rotationX", { duration: 0.32, ease: "power3.out" });
        const qRotY = gsap.quickTo(target, "rotationY", { duration: 0.32, ease: "power3.out" });
        const qX = gsap.quickTo(target, "x", { duration: 0.32, ease: "power3.out" });
        const qY = gsap.quickTo(target, "y", { duration: 0.32, ease: "power3.out" });

        gsap.set(target, { transformPerspective: 700, transformOrigin: "center center" });

        const onCubeMove = (e: MouseEvent) => {
          const rect = target.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          qRotY(nx * maxDeg * 2);
          qRotX(-ny * maxDeg * 2);
          qX(nx * maxShift * 2);
          qY(ny * maxShift * 2);
        };

        const onCubeLeave = () => {
          qRotX(0);
          qRotY(0);
          qX(0);
          qY(0);
        };

        target.addEventListener("mousemove", onCubeMove);
        target.addEventListener("mouseleave", onCubeLeave);
        (target as HTMLElement & { _cubeCleanup?: () => void })._cubeCleanup = () => {
          target.removeEventListener("mousemove", onCubeMove);
          target.removeEventListener("mouseleave", onCubeLeave);
        };
      });

      const menuItems = containerRef.current!.querySelectorAll(".menu-list-item[data-shape]");
      const shapesContainer = containerRef.current!.querySelector(".ambient-background-shapes");

      menuItems.forEach((item) => {
        const shapeIndex = item.getAttribute("data-shape");
        const shape = shapesContainer
          ? shapesContainer.querySelector(`.bg-shape-${shapeIndex}`)
          : null;

        if (!shape) return;
        const shapeEls = shape.querySelectorAll(".shape-element");

        const onEnter = () => {
          if (shapesContainer) {
            shapesContainer.querySelectorAll(".bg-shape").forEach((s) => s.classList.remove("active"));
          }
          shape.classList.add("active");

          gsap.fromTo(
            shapeEls,
            { scale: 0.5, opacity: 0, rotation: -10 },
            {
              scale: 1,
              opacity: 1,
              rotation: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: "back.out(1.7)",
              overwrite: "auto",
            }
          );
        };

        const onLeave = () => {
          gsap.to(shapeEls, {
            scale: 0.8,
            opacity: 0,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => shape.classList.remove("active"),
            overwrite: "auto",
          });
        };

        item.addEventListener("mouseenter", onEnter);
        item.addEventListener("mouseleave", onLeave);

        (item as HTMLElement & { _cleanup?: () => void })._cleanup = () => {
          item.removeEventListener("mouseenter", onEnter);
          item.removeEventListener("mouseleave", onLeave);
        };
      });
    }, containerRef);

    return () => {
      ctx.revert();
      if (containerRef.current) {
        const items = containerRef.current.querySelectorAll(".menu-list-item[data-shape]");
        items.forEach((item) => {
          const el = item as HTMLElement & { _cleanup?: () => void };
          el._cleanup?.();
        });
        const cubeTargets = containerRef.current.querySelectorAll(
          ".nav-close-btn, .nav-link"
        );
        cubeTargets.forEach((target) => {
          const el = target as HTMLElement & { _cubeCleanup?: () => void };
          el._cubeCleanup?.();
        });
      }
    };
  }, []);

  // Menu Open/Close Animation Effect (preserve current icon angle between toggles)
  useEffect(() => {
    if (!containerRef.current) return;

    const root = containerRef.current;
    const navWrap = root.querySelector(".nav-overlay-wrapper");
    const menu = root.querySelector(".menu-content");
    const overlay = root.querySelector(".overlay");
    const bgPanels = root.querySelectorAll(".backdrop-layer");
    const menuLinks = root.querySelectorAll(".nav-link");
    const fadeTargets = root.querySelectorAll("[data-menu-fade]");

    const menuButton = root.querySelector(".nav-close-btn");
    const menuButtonTexts = menuButton?.querySelectorAll("p") ?? [];
    const menuButtonIcon = menuButton?.querySelector(".menu-button-icon") ?? [];

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (navWrap) {
        navWrap.setAttribute("data-nav", "closed");
        gsap.set(navWrap, { display: "none" });
      }
      return;
    }

    tlRef.current?.kill();
    const tl = gsap.timeline({ defaults: { ease: "main", duration: 0.7 } });
    tlRef.current = tl;

    if (isMenuOpen) {
      if (navWrap) navWrap.setAttribute("data-nav", "open");

      tl.set(navWrap, { display: "block" })
        .set(menu, { xPercent: 0 }, "<")
        .to(menuButtonTexts, { yPercent: -100, stagger: 0.2, overwrite: "auto" }, "<")
        .to(menuButtonIcon, { rotate: 315, duration: 0.7, overwrite: "auto" }, "<")
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1 }, "<")
        .fromTo(bgPanels, { xPercent: 101 }, { xPercent: 0, stagger: 0.12, duration: 0.575 }, "<")
        .fromTo(
          menuLinks,
          { yPercent: 140, rotate: 10 },
          { yPercent: 0, rotate: 0, stagger: 0.05 },
          "<+=0.35"
        );

      if (fadeTargets.length) {
        tl.fromTo(
          fadeTargets,
          { autoAlpha: 0, yPercent: 50 },
          { autoAlpha: 1, yPercent: 0, stagger: 0.04, clearProps: "all" },
          "<+=0.2"
        );
      }
    } else {
      if (navWrap) navWrap.setAttribute("data-nav", "closed");

      tl.to(overlay, { autoAlpha: 0 })
        .to(menu, { xPercent: 120 }, "<")
        .to(menuButtonTexts, { yPercent: 0, stagger: 0.1, overwrite: "auto" }, "<")
        .to(menuButtonIcon, { rotate: 0, duration: 0.7, overwrite: "auto" }, "<")
        .set(navWrap, { display: "none" });
    }
  }, [isMenuOpen]);

  // keydown Escape handling
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div ref={containerRef}>
      <div className="site-header-wrapper">
        <header className="header">
          <div className="container is--full">
            <nav className="nav-row justify-end" aria-label="Primary navigation">
              <div className="nav-row__right">
                <button
                  type="button"
                  className="nav-close-btn"
                  onClick={toggleMenu}
                  aria-expanded={isMenuOpen}
                  aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                  style={{ pointerEvents: "auto" }}
                >
                  <div className="menu-button-text">
                    <p className="p-large">Menu</p>
                    <p className="p-large">Close</p>
                  </div>
                  <div className="icon-wrap">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="100%"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="menu-button-icon"
                      aria-hidden="true"
                    >
                      <path
                        d="M7.33333 16L7.33333 -3.2055e-07L8.66667 -3.78832e-07L8.66667 16L7.33333 16Z"
                        fill="currentColor"
                      />
                      <path
                        d="M16 8.66667L-2.62269e-07 8.66667L-3.78832e-07 7.33333L16 7.33333L16 8.66667Z"
                        fill="currentColor"
                      />
                      <path
                        d="M6 7.33333L7.33333 7.33333L7.33333 6C7.33333 6.73637 6.73638 7.33333 6 7.33333Z"
                        fill="currentColor"
                      />
                      <path
                        d="M10 7.33333L8.66667 7.33333L8.66667 6C8.66667 6.73638 9.26362 7.33333 10 7.33333Z"
                        fill="currentColor"
                      />
                      <path
                        d="M6 8.66667L7.33333 8.66667L7.33333 10C7.33333 9.26362 6.73638 8.66667 6 8.66667Z"
                        fill="currentColor"
                      />
                      <path
                        d="M10 8.66667L8.66667 8.66667L8.66667 10C8.66667 9.26362 9.26362 8.66667 10 8.66667Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                </button>
              </div>
            </nav>
          </div>
        </header>
      </div>

      <section className="fullscreen-menu-container">
        <div data-nav="closed" className="nav-overlay-wrapper">
          <div className="overlay" onClick={closeMenu}></div>
          <nav className="menu-content" aria-label="Full screen menu">
            <div className="menu-bg">
              <div className="backdrop-layer first"></div>
              <div className="backdrop-layer second"></div>
              <div className="backdrop-layer"></div>

              <div className="ambient-background-shapes">
                <svg className="bg-shape bg-shape-1" viewBox="0 0 400 400" fill="none">
                  <circle className="shape-element" cx="90" cy="120" r="46" stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" />
                  <circle className="shape-element" cx="300" cy="90" r="68" stroke="rgba(198,164,100,0.12)" strokeWidth="1.2" />
                  <circle className="shape-element" cx="210" cy="295" r="88" stroke="rgba(255,255,255,0.07)" strokeWidth="1.2" />
                  <circle className="shape-element" cx="345" cy="285" r="34" stroke="rgba(198,164,100,0.11)" strokeWidth="1.2" />
                </svg>

                <svg className="bg-shape bg-shape-2" viewBox="0 0 400 400" fill="none">
                  <path
                    className="shape-element"
                    d="M0 190 Q100 110, 200 190 T 400 190"
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth="1.5"
                    fill="none"
                  />
                  <path
                    className="shape-element"
                    d="M0 245 Q100 165, 200 245 T 400 245"
                    stroke="rgba(198,164,100,0.12)"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>

                <svg className="bg-shape bg-shape-3" viewBox="0 0 400 400" fill="none">
                  <circle className="shape-element" cx="60" cy="60" r="3" fill="rgba(255,255,255,0.18)" />
                  <circle className="shape-element" cx="150" cy="60" r="3" fill="rgba(198,164,100,0.20)" />
                  <circle className="shape-element" cx="250" cy="60" r="3" fill="rgba(255,255,255,0.18)" />
                  <circle className="shape-element" cx="340" cy="60" r="3" fill="rgba(198,164,100,0.20)" />
                  <circle className="shape-element" cx="105" cy="155" r="4" fill="rgba(198,164,100,0.18)" />
                  <circle className="shape-element" cx="200" cy="155" r="4" fill="rgba(255,255,255,0.16)" />
                  <circle className="shape-element" cx="295" cy="155" r="4" fill="rgba(198,164,100,0.18)" />
                  <circle className="shape-element" cx="60" cy="250" r="3.5" fill="rgba(255,255,255,0.16)" />
                  <circle className="shape-element" cx="150" cy="250" r="3.5" fill="rgba(198,164,100,0.18)" />
                  <circle className="shape-element" cx="250" cy="250" r="3.5" fill="rgba(255,255,255,0.16)" />
                  <circle className="shape-element" cx="340" cy="250" r="3.5" fill="rgba(198,164,100,0.18)" />
                  <circle className="shape-element" cx="105" cy="340" r="3" fill="rgba(255,255,255,0.16)" />
                  <circle className="shape-element" cx="200" cy="340" r="3" fill="rgba(198,164,100,0.18)" />
                  <circle className="shape-element" cx="295" cy="340" r="3" fill="rgba(255,255,255,0.16)" />
                </svg>

                <svg className="bg-shape bg-shape-4" viewBox="0 0 400 400" fill="none">
                  <rect
                    className="shape-element"
                    x="70"
                    y="80"
                    width="130"
                    height="130"
                    rx="18"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1.2"
                  />
                  <rect
                    className="shape-element"
                    x="210"
                    y="190"
                    width="130"
                    height="130"
                    rx="18"
                    stroke="rgba(198,164,100,0.12)"
                    strokeWidth="1.2"
                  />
                </svg>

                <svg className="bg-shape bg-shape-5" viewBox="0 0 400 400" fill="none">
                  <line className="shape-element" x1="0" y1="110" x2="290" y2="400" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
                  <line className="shape-element" x1="110" y1="0" x2="400" y2="290" stroke="rgba(198,164,100,0.10)" strokeWidth="1.5" />
                  <line className="shape-element" x1="210" y1="0" x2="400" y2="190" stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            <div className="menu-content-wrapper">
              <ul className="menu-list">
                {MENU_ITEMS.map((item) => (
                  <li key={item.href} className="menu-list-item" data-shape={item.shape}>
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      className="nav-link"
                    >
                      <p
                        className="nav-link-text"
                        {...(item.fade ? { "data-menu-fade": "" } : {})}
                      >
                        {item.label}
                      </p>
                      <div className="nav-link-hover-bg"></div>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs tracking-[0.16em] uppercase text-white/65">
                <span className="text-[#E8D49E]/90">
                  {tagline || BRAND.tagline}
                </span>
                <a
                  href={`tel:${phoneRaw || BRAND.phoneRaw}`}
                  className="hover:text-white transition-colors"
                >
                  {phoneDisplay || BRAND.phoneDisplay}
                </a>
              </div>
            </div>
          </nav>
        </div>
      </section>
    </div>
  );
}

export { Component as SterlingGateKineticNavigation };
