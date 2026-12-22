"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";
import { ProjectCategory, ProjectItem } from "@/lib/site-data";

const THEME_BY_CATEGORY: Record<
  ProjectCategory,
  { base: string; glowA: string; glowB: string }
> = {
  Living: {
    base: "#17110E",
    glowA: "rgba(180, 118, 68, 0.36)",
    glowB: "rgba(92, 62, 42, 0.30)",
  },
  Kitchen: {
    base: "#0F151E",
    glowA: "rgba(71, 85, 105, 0.42)",
    glowB: "rgba(148, 163, 184, 0.20)",
  },
  Bedroom: {
    base: "#1B1613",
    glowA: "rgba(168, 138, 108, 0.34)",
    glowB: "rgba(120, 96, 74, 0.28)",
  },
  Wardrobe: {
    base: "#16100E",
    glowA: "rgba(140, 92, 66, 0.38)",
    glowB: "rgba(82, 54, 42, 0.32)",
  },
  "TV unit": {
    base: "#111422",
    glowA: "rgba(99, 102, 241, 0.30)",
    glowB: "rgba(148, 163, 184, 0.22)",
  },
  Commercial: {
    base: "#0B162C",
    glowA: "rgba(37, 99, 235, 0.34)",
    glowB: "rgba(99, 102, 241, 0.26)",
  },
};

interface CylindricalGallery3DProps {
  projects: ProjectItem[];
  fullScreen?: boolean;
  scrollLocked?: boolean;
  viewMode?: "gallery" | "list";
  onViewModeChange?: (mode: "gallery" | "list") => void;
}

function createCurvedLabelTexture(index: number, project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const num = String(index + 1).padStart(2, "0");
    const meta = `${num}  ·  ${project.category.toUpperCase()}  ·  ${project.status.toUpperCase()}`;

    ctx.font = "500 26px Montserrat, system-ui, sans-serif";
    ctx.fillStyle = "#a5b4fc";
    ctx.fillText(meta, canvas.width / 2, 54);

    ctx.font = "600 54px Anton, Impact, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(project.title.toUpperCase(), canvas.width / 2, 126);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function CylindricalGallery3D({
  projects,
  fullScreen = false,
  scrollLocked = false,
  viewMode = "gallery",
  onViewModeChange,
}: CylindricalGallery3DProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [projects]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || projects.length === 0) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const spiralGroup = new THREE.Group();
    scene.add(spiralGroup);

    const radius = 3.55;
    const arcAngle = 1.06;
    const panelHeight = 2.05;
    const labelHeight = 0.42;
    const angleStep = 1.08;
    const yStep = 0.96;

    const sharedGeometry = new THREE.CylinderGeometry(
      radius,
      radius,
      panelHeight,
      44,
      1,
      true,
      -arcAngle / 2,
      arcAngle
    );

    const sharedLabelGeometry = new THREE.CylinderGeometry(
      radius + 0.01,
      radius + 0.01,
      labelHeight,
      44,
      1,
      true,
      -arcAngle / 2,
      arcAngle
    );

    const textureLoader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    interface PanelEntry {
      mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
      labelMat: THREE.MeshBasicMaterial;
      baseAngle: number;
      baseY: number;
      index: number;
      slug: string;
    }

    const panels: PanelEntry[] = [];
    const totalCount = projects.length;
    const midOffset = ((totalCount - 1) * yStep) / 2;

    projects.forEach((project, idx) => {
      const texture = textureLoader.load(project.image);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAnisotropy;

      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(sharedGeometry, material);
      const baseAngle = idx * angleStep;
      const baseY = -(idx * yStep - midOffset);

      mesh.position.y = baseY;
      mesh.rotation.y = baseAngle;
      mesh.userData = { index: idx, slug: project.slug };

      // Curved 3D label strip directly beneath the photo
      const labelTex = createCurvedLabelTexture(idx, project);
      labelTex.anisotropy = maxAnisotropy;
      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const labelMesh = new THREE.Mesh(sharedLabelGeometry, labelMat);
      labelMesh.position.y = -(panelHeight / 2 + labelHeight / 2 + 0.06);
      labelMesh.userData = { index: idx, slug: project.slug };
      mesh.add(labelMesh);

      spiralGroup.add(mesh);
      panels.push({ mesh, labelMat, baseAngle, baseY, index: idx, slug: project.slug });
    });

    let targetProgress = 0;
    let currentProgress = 0;
    let velocity = 0;
    let idleDrift = 0;
    let scrollDrift = 0;
    let isDragging = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      dragDistance += Math.hypot(dx, dy);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      targetProgress -= dx * 0.0045 + dy * 0.002;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      if (dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(spiralGroup.children, true);
        if (hits.length > 0) {
          const hit = hits[0].object;
          const idx = hit.userData.index as number;
          const slug = hit.userData.slug as string;
          const currentNearest = Math.round(currentProgress);
          if (idx === currentNearest) {
            router.push(`/projects/${slug}`);
          } else {
            targetProgress = idx;
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (scrollLocked) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetProgress += delta * 0.0022;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    if (fullScreen) {
      window.addEventListener("wheel", onWheel, { passive: false });
    } else if (!scrollLocked) {
      dom.addEventListener("wheel", onWheel, { passive: false });
    }

    const onResize = () => {
      if (!container) return;
      const viewW = container.clientWidth || window.innerWidth;
      const viewH = container.clientHeight || window.innerHeight;
      camera.aspect = viewW / viewH;
      camera.position.z = viewW < 640 ? 12.8 : 9.8;
      camera.updateProjectionMatrix();
      renderer.setSize(viewW, viewH);
    };
    onResize();
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);

      if (scrollLocked && outerRef.current) {
        const rect = outerRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        if (!shouldReduceMotion && !isDragging) {
          scrollDrift += 0.0009;
        }
        targetProgress = progress * Math.max(0, totalCount - 1) + scrollDrift;
      } else {
        if (!shouldReduceMotion && !isDragging) {
          idleDrift += 0.0014;
          targetProgress += 0.0014;
        }

        if (targetProgress > totalCount - 0.5) {
          if (!isDragging && idleDrift > 0) {
            targetProgress = 0;
          } else {
            targetProgress = totalCount - 1;
          }
        } else if (targetProgress < -0.3) {
          targetProgress = 0;
        }
      }

      const prevProgress = currentProgress;
      currentProgress += (targetProgress - currentProgress) * 0.07;
      const instantVel = currentProgress - prevProgress;
      velocity += (instantVel - velocity) * 0.18;

      spiralGroup.rotation.y = -currentProgress * angleStep;
      spiralGroup.position.y = currentProgress * yStep - midOffset;
      spiralGroup.rotation.z = shouldReduceMotion
        ? 0
        : Math.max(-0.04, Math.min(0.04, -velocity * 0.55));

      const tSec = now * 0.001;
      let closestIdx = 0;
      let minDist = Infinity;

      for (const panel of panels) {
        const worldAngle = panel.baseAngle + spiralGroup.rotation.y;
        const cos = Math.cos(worldAngle);
        const distFromFocus = Math.abs(panel.index - currentProgress);

        if (distFromFocus < minDist) {
          minDist = distFromFocus;
          closestIdx = panel.index;
        }

        const isFrontFactor = Math.max(0, 1 - distFromFocus * 0.85);
        const focusFade = Math.max(0.14, 1 - distFromFocus * 0.25);
        const facingFade = cos > 0 ? 0.28 + 0.72 * cos : Math.max(0.1, 0.28 + cos * 0.18);
        const finalOpacity = Math.min(1, focusFade * facingFade);

        panel.mesh.material.opacity = finalOpacity;
        panel.labelMat.opacity = cos > 0.15 ? finalOpacity : 0;

        const jiggle = shouldReduceMotion
          ? 0
          : Math.sin(tSec * 2.2 + panel.index * 1.4) * 0.012 + velocity * 0.45;
        const popScale = 1 + isFrontFactor * 0.08 + Math.min(0.06, Math.abs(velocity) * 0.4);
        panel.mesh.scale.set(popScale, popScale, popScale);
        panel.mesh.rotation.z = jiggle;
      }

      setActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);

      sharedGeometry.dispose();
      sharedLabelGeometry.dispose();
      panels.forEach((p) => {
        p.mesh.material.map?.dispose();
        p.mesh.material.dispose();
        p.labelMat.map?.dispose();
        p.labelMat.dispose();
      });
      renderer.dispose();
    };
  }, [projects, router, shouldReduceMotion, fullScreen, scrollLocked]);

  if (projects.length === 0) return null;

  const activeProject = projects[activeIdx] ?? projects[0];
  const activeTheme =
    THEME_BY_CATEGORY[activeProject.category] ?? THEME_BY_CATEGORY.Commercial;

  const innerCanvas = (
    <div
      style={{ backgroundColor: activeTheme.base }}
      className={`relative w-full overflow-hidden text-[#F5F5F5] select-none transition-colors duration-1000 ease-out ${
        fullScreen || scrollLocked
          ? "h-[100svh]"
          : "h-[82vh] min-h-[580px] rounded-3xl border border-white/15 shadow-2xl"
      }`}
    >
      {/* Dynamic ambient color orbs that morph smoothly with the active photo */}
      <div
        className="pointer-events-none absolute -top-1/4 -left-1/4 w-[80%] h-[80%] rounded-full blur-3xl transition-all duration-1000 ease-out"
        style={{ background: activeTheme.glowA }}
      />
      <div
        className="pointer-events-none absolute -bottom-1/4 -right-1/4 w-[80%] h-[80%] rounded-full blur-3xl transition-all duration-1000 ease-out"
        style={{ background: activeTheme.glowB }}
      />

      {/* Transparent frosted-glass atmospheric layer */}
      <div
        className="pointer-events-none absolute inset-0 backdrop-blur-3xl bg-white/[0.03] border border-white/10"
        style={{
          boxShadow: "inset 0 0 120px rgba(255, 255, 255, 0.04)",
        }}
      />

      <div
        ref={mountRef}
        className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute top-7 left-6 sm:left-10 z-20 text-[10px] tracking-[0.22em] uppercase text-white/75 leading-relaxed">
        <p>Gruham Spaces &amp; Design</p>
        <p>Vadodara · Gujarat</p>
      </div>

      {onViewModeChange && (
        <div className="absolute bottom-7 left-6 sm:left-10 z-20 flex flex-col gap-1 text-[11px] tracking-[0.18em] uppercase">
          <button
            type="button"
            onClick={() => onViewModeChange("gallery")}
            className={`text-left transition-colors ${
              viewMode === "gallery"
                ? "text-white font-medium"
                : "text-white/45 hover:text-white/80"
            }`}
          >
            {viewMode === "gallery" ? "[•]" : "[ ]"} Gallery
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            className={`text-left transition-colors ${
              viewMode === "list"
                ? "text-white font-medium"
                : "text-white/45 hover:text-white/80"
            }`}
          >
            {viewMode === "list" ? "[•]" : "[ ]"} List
          </button>
        </div>
      )}
    </div>
  );

  if (scrollLocked) {
    return (
      <div ref={outerRef} className="relative h-[420vh] bg-[#0B1A33]">
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          {innerCanvas}
        </div>
      </div>
    );
  }

  return innerCanvas;
}
