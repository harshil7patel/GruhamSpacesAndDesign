"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";

interface SpatialTerrainCanvasProps {
  /** Normalized scroll progress [0..1] moving camera through the topographic valley */
  scrollProgress: number;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform vec2 uPulseCenter;
  uniform float uPulseTime;

  attribute float aSeed;

  varying float vElevation;
  varying float vGlow;
  varying float vContour;

  // Classic smooth layered ridge noise for architectural topographic valley
  float waveHeight(vec2 p, float t) {
    float n1 = sin(p.x * 0.22 + t * 0.35) * cos(p.y * 0.18 - t * 0.24) * 1.45;
    float n2 = sin(p.x * 0.48 - p.y * 0.36 + t * 0.28) * 0.65;
    float n3 = cos((p.x + p.y) * 0.14 + t * 0.18) * 0.85;
    // Open architectural valley down the center (x near 0), higher sculpted ridges left & right
    float valley = smoothstep(0.0, 14.0, abs(p.x)) * 2.25;
    return n1 + n2 + n3 + valley - 1.1;
  }

  void main() {
    vec3 pos = position;
    float travelZ = uScroll * 18.0;
    vec2 samplePos = vec2(pos.x, pos.z - travelZ);

    float h = waveHeight(samplePos, uTime);

    // Interactive cursor elevation bulge
    float distToCursor = distance(pos.xz, uMouse);
    float cursorInfluence = exp(-distToCursor * 0.16) * uMouseActive;
    h += cursorInfluence * 1.45;

    // Interactive click shockwave pulse across contours
    float pulseRadius = uPulseTime * 16.0;
    float distToPulse = distance(pos.xz, uPulseCenter);
    float waveRing = exp(-pow((distToPulse - pulseRadius) * 0.55, 2.0)) * exp(-uPulseTime * 1.1);
    h += waveRing * 1.1;

    pos.y = h;
    vElevation = h;
    vGlow = clamp(cursorInfluence + waveRing * 1.2, 0.0, 1.0);
    // Contour contour-line harmonic for crisp glowing topographic rings
    vContour = smoothstep(0.82, 0.98, abs(sin(h * 4.4)));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = 22.0 / max(1.0, -mvPosition.z);
    float baseSize = mix(1.35, 3.0, vContour) + vGlow * 2.6 + aSeed * 0.4;
    gl_PointSize = clamp(baseSize * depthScale, 1.0, 7.5);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vElevation;
  varying float vGlow;
  varying float vContour;

  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;

    float softDot = pow(1.0 - r, 1.75);

    vec3 deepIndigo = vec3(0.388, 0.400, 0.945);   // #6366F1
    vec3 silverMist = vec3(0.76, 0.80, 0.88);
    vec3 warmGold   = vec3(0.776, 0.643, 0.392);   // #C6A464

    float ridgeMix = clamp((vElevation + 1.5) * 0.25, 0.0, 1.0);
    vec3 baseCol = mix(deepIndigo, silverMist, ridgeMix * 0.72);
    baseCol = mix(baseCol, warmGold, vContour * 0.62);
    baseCol = mix(baseCol, vec3(0.95, 0.91, 0.78), vGlow * 0.85);

    float alpha = softDot * (0.34 + vContour * 0.44 + vGlow * 0.48);
    gl_FragColor = vec4(baseCol, clamp(alpha, 0.0, 0.95));
  }
`;

export function SpatialTerrainCanvas({
  scrollProgress,
}: SpatialTerrainCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07090e, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 4.6, 12.5);
    camera.lookAt(0, 0.2, -6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Build dense architectural particle valley grid
    const cols = 128;
    const rows = 96;
    const count = cols * rows;
    const spanX = 36;
    const spanZ = 34;

    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    let ptr = 0;
    for (let ix = 0; ix < cols; ix++) {
      for (let iz = 0; iz < rows; iz++) {
        const u = ix / (cols - 1) - 0.5;
        const v = iz / (rows - 1) - 0.5;
        positions[ptr * 3] = u * spanX;
        positions[ptr * 3 + 1] = 0;
        positions[ptr * 3 + 2] = v * spanZ - 6;
        seeds[ptr] = Math.sin(ix * 12.9898 + iz * 78.233) * 0.5 + 0.5;
        ptr++;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, -4) },
      uMouseActive: { value: 0 },
      uPulseCenter: { value: new THREE.Vector2(0, -4) },
      uPulseTime: { value: 10 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Plane projection for smooth cursor-to-terrain interaction
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();
    const targetMouse = new THREE.Vector2(0, -4);
    let targetActive = 0;
    let camTargetX = 0;
    let camTargetY = 4.6;

    const projectMouse = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        targetMouse.set(hitPoint.x, hitPoint.z);
      }
      camTargetX = ndc.x * 1.15;
      camTargetY = 4.6 + ndc.y * 0.45;
    };

    const onPointerMove = (e: PointerEvent) => {
      targetActive = 1;
      projectMouse(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      targetActive = 0;
      camTargetX = 0;
      camTargetY = 4.6;
    };

    const onPointerDown = (e: PointerEvent) => {
      projectMouse(e.clientX, e.clientY);
      uniforms.uPulseCenter.value.copy(targetMouse);
      uniforms.uPulseTime.value = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let lastTime = performance.now();

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      if (!reducedMotion) {
        uniforms.uTime.value += dt;
        uniforms.uPulseTime.value += dt * 1.4;
      }

      uniforms.uScroll.value += (scrollRef.current - uniforms.uScroll.value) * 0.08;
      uniforms.uMouse.value.lerp(targetMouse, 0.12);
      uniforms.uMouseActive.value += (targetActive - uniforms.uMouseActive.value) * 0.08;

      camera.position.x += (camTargetX - camera.position.x) * 0.05;
      camera.position.y += (camTargetY - camera.position.y) * 0.05;
      camera.lookAt(camera.position.x * 0.25, 0.15 - scrollRef.current * 0.6, -6);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-95"
    />
  );
}
