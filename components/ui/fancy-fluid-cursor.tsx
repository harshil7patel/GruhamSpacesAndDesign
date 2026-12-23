/// <reference types="@webgpu/types" />
"use client";

import { useCallback, useEffect, useInsertionEffect, useRef, useState, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/internals/dom/use-live-ref.ts ----
/**
 * A read-only ref mirroring `value`, written in `useInsertionEffect` for the same
 * reason as `useEventCallback`. The React counterpart of a Svelte getter for a
 * NON-callback value: a long-lived closure (a document listener, an observer
 * callback, a stack entry) reads `ref.current` and sees the latest render's value
 * without being rebuilt.
 */
export function useLiveRef<T>(value: T): { readonly current: T } {
	const ref = useRef<T>(value);

	useInsertionEffect(() => {
		ref.current = value;
	}, [value]);

	return ref;
}

// ---- inlined from src/internals/motion/media-query.ts ----
/**
 * Live `matchMedia` state as a hook.
 *
 * `useSyncExternalStore`, and this file is the archetype for choosing it: a
 * store React does not own, mutated outside React's knowledge, that must not
 * tear across a concurrent render — and whose `getServerSnapshot` returns
 * `fallback` for the server render AND the hydration render, which eliminates
 * the whole mismatch class rather than papering over it. A
 * `useState` + `useEffect` version reaches the same end state with one extra
 * committed frame and a real hydration mismatch the moment someone
 * "optimises" the initializer into a lazy `window.matchMedia` read.
 *
 * The Svelte source's `start()`/`stop()` pair has no counterpart here (D-4): it
 * exists only because that framework has no lifecycle-bound reactive
 * primitive, so the factory had to be constructible during SSR before any
 * effect ran. `useSyncExternalStore` IS that lifecycle, with the hydration
 * guarantee on top. The consuming pattern collapses from three lines to
 * `const reduced = useReducedMotion();`.
 *
 * `getSnapshot` is called by React on every render and again after every store
 * change, so it must not allocate: `window.matchMedia(query)` mints a NEW
 * `MediaQueryList` on each call, and one `useReducedMotion()` in a
 * scroll-driven tree turns that into garbage on every frame. The list is
 * therefore memoised per query, and dropped again on the two events that can
 * make a memoised one wrong:
 *
 * - `window.matchMedia` itself being replaced. The cache is keyed on the
 *   current function as well as the query, which is what keeps the source's
 *   own rationale intact: a test that overrides `matchMedia` wholesale
 *   installs a different function, the key stops matching, and the very next
 *   call resolves against the new implementation.
 * - A `change` event actually firing. A real `MediaQueryList.matches` is live
 *   — the browser updates the object you already hold — but a stub that
 *   captures `matches` at construction is not, and re-resolving once per real
 *   preference change (a rare, user-driven event) costs nothing and makes the
 *   hook correct against both. The subscription itself stays on the list it
 *   was added to, so no listener is stranded.
 *
 * Between those, every render reuses one list. `matches` is a boolean, so
 * snapshot identity is a non-issue either way.
 */

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function canMatchMedia(): boolean {
	return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

/** The `window.matchMedia` the cache below was built against. A different
 *  function means a different implementation, so the cache is dropped. */
let cachedImpl: typeof window.matchMedia | undefined;
let cache = new Map<string, MediaQueryList>();

/**
 * The `MediaQueryList` for `query`, allocated once per (implementation, query)
 * pair. Called through `window.` rather than a saved reference, because
 * `matchMedia` is a `Window` method and an unbound call throws in a real
 * browser; the saved reference is only ever compared, never invoked.
 */
function mediaQueryList(query: string): MediaQueryList {
	if (cachedImpl !== window.matchMedia) {
		cachedImpl = window.matchMedia;
		cache = new Map();
	}

	const existing = cache.get(query);
	if (existing) return existing;

	const mql = window.matchMedia(query);
	cache.set(query, mql);
	return mql;
}

/** Drop one query's memoised list, so the next snapshot resolves a fresh one. */
function invalidate(query: string): void {
	cache.delete(query);
}

/**
 * `true` while `query` matches. `fallback` is the answer on the server, during
 * hydration, and on a host without `matchMedia` at all.
 */
export function useMediaQuery(query: string, fallback = false): boolean {
	const subscribe = useCallback(
		(onStoreChange: () => void) => {
			if (!canMatchMedia()) return () => {};

			const mql = mediaQueryList(query);
			// Invalidate BEFORE waking React, so the snapshot it reads next is
			// resolved against the media state that just changed.
			const handleChange = () => {
				invalidate(query);
				onStoreChange();
			};

			mql.addEventListener("change", handleChange);
			return () => {
				mql.removeEventListener("change", handleChange);
			};
		},
		[query]
	);

	const getSnapshot = useCallback(() => {
		if (!canMatchMedia()) return fallback;
		return mediaQueryList(query).matches;
	}, [query, fallback]);

	const getServerSnapshot = useCallback(() => fallback, [fallback]);

	return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** `useMediaQuery(REDUCED_MOTION_QUERY, false)` — reduced motion is never
 * assumed before the browser has actually been asked. */
export function useReducedMotion(): boolean {
	return useMediaQuery(REDUCED_MOTION_QUERY, false);
}

// ---- inlined from src/components/fluid-cursor/fluid-shared.ts ----
// Pure helpers shared by the WebGL and WebGPU fluid engines.

export interface ColorRGB {
	r: number;
	g: number;
	b: number;
}

export interface Pointer {
	id: number;
	texcoordX: number;
	texcoordY: number;
	prevTexcoordX: number;
	prevTexcoordY: number;
	deltaX: number;
	deltaY: number;
	down: boolean;
	moved: boolean;
	color: ColorRGB;
}

export function pointerPrototype(): Pointer {
	return {
		id: -1,
		texcoordX: 0,
		texcoordY: 0,
		prevTexcoordX: 0,
		prevTexcoordY: 0,
		deltaX: 0,
		deltaY: 0,
		down: false,
		moved: false,
		color: { r: 0, g: 0, b: 0 },
	};
}

export function hexToRgb(hex: string): ColorRGB {
	const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
	if (!result) {
		console.warn(
			`[FluidCursor] Invalid hex color: "${hex}". Expected format: "#rrggbb". Falling back to white.`
		);
		return { r: 1, g: 1, b: 1 };
	}
	// The three groups are mandatory in the pattern above, so a match always
	// carries them.
	return {
		r: parseInt(result[1]!, 16) / 255,
		g: parseInt(result[2]!, 16) / 255,
		b: parseInt(result[3]!, 16) / 255,
	};
}

export function HSVtoRGB(h: number, s: number, v: number): ColorRGB {
	let r = 0;
	let g = 0;
	let b = 0;
	const i = Math.floor(h * 6);
	const f = h * 6 - i;
	const p = v * (1 - s);
	const q = v * (1 - f * s);
	const t = v * (1 - (1 - f) * s);

	switch (i % 6) {
		case 0:
			r = v;
			g = t;
			b = p;
			break;
		case 1:
			r = q;
			g = v;
			b = p;
			break;
		case 2:
			r = p;
			g = v;
			b = t;
			break;
		case 3:
			r = p;
			g = q;
			b = v;
			break;
		case 4:
			r = t;
			g = p;
			b = v;
			break;
		case 5:
			r = v;
			g = p;
			b = q;
			break;
	}
	return { r, g, b };
}

export function wrap(value: number, min: number, max: number) {
	const range = max - min;
	if (range === 0) return min;
	return ((value - min) % range) + min;
}

/** Sim/dye grid size for a given base resolution and drawing buffer dimensions. */
export function getSimResolution(resolution: number, bufferWidth: number, bufferHeight: number) {
	const aspectRatio = bufferWidth / bufferHeight;
	const aspect = aspectRatio < 1 ? 1 / aspectRatio : aspectRatio;
	const min = Math.round(resolution);
	const max = Math.round(resolution * aspect);
	if (bufferWidth > bufferHeight) {
		return { width: max, height: min };
	}
	return { width: min, height: max };
}

export function correctRadius(radius: number, width: number, height: number) {
	const aspectRatio = width / height;
	if (aspectRatio > 1) return radius * aspectRatio;
	return radius;
}

/**
 * In contained mode the splat radius is a fraction of the canvas, so the same
 * settings that look right fullscreen produce a tiny effect inside a small
 * demo container. Grow the radius with the viewport/container ratio —
 * sub-linearly in apparent size (the gaussian's characteristic length is
 * sqrt(radius), so `radius * k` scales the length by sqrt(k)): a small demo
 * reads bigger without mimicking fullscreen 1:1. Must be applied to the
 * final, aspect-corrected radius; the 0.09 cap keeps the characteristic
 * length under ~30% of the container height.
 */
export function scaleRadiusForContainer(
	radius: number,
	containerHeight: number,
	viewportHeight: number
): number {
	if (containerHeight <= 0 || viewportHeight <= 0) return radius;
	const k = viewportHeight / containerHeight;
	if (k <= 1) return radius;
	// The cap only limits the auto-scaling — a caller-provided radius that is
	// already larger must never be shrunk by entering a small container.
	return Math.max(radius, Math.min(radius * k, 0.09));
}

/**
 * Dye a click deposits at its centre, in multiples of the hue: the engine's
 * default `colorIntensity` (0.15) times the ×10 boost the solver has always
 * given a click — the amount that reads as a bright pop on every renderer.
 */
export const CLICK_PEAK = 1.5;

/**
 * The boost a click applies to an already intensity-scaled colour, chosen so
 * the peak lands on CLICK_PEAK whatever `colorIntensity` is.
 *
 * The historical fixed ×10 compounded `colorIntensity`. At the default 0.15
 * that is a 1.5 peak; but the dither pass asks consumers to raise the
 * intensity to ≈0.4+, and at 0.6 the same ×10 stacked 5.4 per click into an
 * unclamped half-float dye buffer that the dither display then clamps to 1
 * and quantises — every click grew a flat, saturated disc that never read as
 * a splat. Capping the boost at 10 keeps intensities ≤ 0.15 byte-identical.
 */
export function clickBoost(colorIntensity: number): number {
	if (!(colorIntensity > 0)) return 0;
	return Math.min(10, CLICK_PEAK / colorIntensity);
}

export function correctDeltaX(delta: number, width: number, height: number) {
	const aspectRatio = width / height;
	if (aspectRatio < 1) return delta * aspectRatio;
	return delta;
}

export function correctDeltaY(delta: number, width: number, height: number) {
	const aspectRatio = width / height;
	if (aspectRatio > 1) return delta / aspectRatio;
	return delta;
}

/**
 * How the fluid is actually being rendered, surfaced as data so callers can
 * react (e.g. tell true HDR output apart from a clamped fallback):
 * - "webgpu-hdr": WebGPU with extended tone mapping active AND a display
 *   reporting `(dynamic-range: high)` — true HDR output.
 * - "webgpu-sdr": WebGPU float16 + P3, but the browser clamped tone mapping or
 *   the output display is SDR.
 * - "webgl-p3":   WebGL fallback with a display-p3 drawing buffer.
 * - "webgl-sdr":  WebGL fallback, plain sRGB.
 * - "none":       no GPU rendering available at all; the handle is inert.
 *
 * Sampled once when the handle is created: it does not update if the window
 * later moves to a display with a different dynamic range.
 */
export type FluidRenderLevel = "webgpu-hdr" | "webgpu-sdr" | "webgl-p3" | "webgl-sdr" | "none";

/**
 * Imperative control surface handed to `FluidCursor`'s `onReady` callback so a
 * parent can drive the simulation programmatically (trace a path, fire a
 * one-off burst) and read back which render path actually engaged. Coordinates
 * are in [0,1] with the ORIGIN AT THE TOP-LEFT (CSS convention); velocity is
 * derived from consecutive `moveTo` calls, so smooth paths feel like a real
 * cursor. Any engine-specific Y flip is internal.
 */
export interface FluidCursorHandle {
	/** Drive the synthetic pointer like a mouse. The next `moveTo` after `penUp` repositions without drawing. */
	moveTo(x: number, y: number, color?: ColorRGB): void;
	/** Lift the pen so the next `moveTo` repositions without producing a connecting streak. */
	penUp(): void;
	/** One-off impulse (click-like burst). Same coord convention; dx/dy in engine velocity units. */
	burst(x: number, y: number, dx: number, dy: number, color: ColorRGB): void;
	readonly renderLevel: FluidRenderLevel;
}

// ---- inlined from src/components/fluid-cursor/dev.ts ----
// Dev-only diagnostics gate.
//
// `process.env.NODE_ENV` is the one flag every React toolchain already
// replaces statically, so it is read as that exact literal, inside try/catch:
// where nothing rewrites it and no `process` exists the read throws, is caught,
// and the gate reads false, the safe default for a published package. No
// `typeof process` guard may sit in front: in a browser bundle it would
// short-circuit before the rewritten literal is reached. `process` is declared
// locally so no Node typings are needed.
//
// Read lazily, inside a function: nothing here may run at module scope, so the
// value can never differ between a server render and its hydration.
declare const process: { env: { NODE_ENV?: string } };

export function isDev(): boolean {
	try {
		return process.env.NODE_ENV !== "production";
	} catch {
		return false;
	}
}

// ---- inlined from src/components/fluid-cursor/webgpu-engine.ts ----
/// <reference types="@webgpu/types" />
// WebGPU HDR engine for FluidCursor.
//
// Port of the WebGL fluid simulation to WGSL, rendering into an
// `rgba16float` canvas configured with `colorSpace: "display-p3"` and
// `toneMapping: { mode: "extended" }`. On HDR displays, dye values pushed
// above 1.0 by the exposure boost render brighter than SDR white; on wide
// gamut (P3) displays colors are noticeably more saturated. Browsers that
// ignore the `toneMapping` member simply clamp to SDR — the sim still runs.
//
// The math mirrors the GLSL shaders of the WebGL path pass for pass
// (splat, curl, vorticity, divergence, clear, pressure Jacobi iterations,
// gradient subtract, advection, display). Any behavioral change here must be
// mirrored in the WebGL path and vice versa.

export interface WebGpuFluidOptions {
	simResolution: number;
	dyeResolution: number;
	densityDissipation: number;
	velocityDissipation: number;
	pressure: number;
	pressureIterations: number;
	curl: number;
	splatRadius: number;
	splatForce: number;
	shading: boolean;
	colorUpdateSpeed: number;
	/** Display exposure multiplier — values above 1 create the HDR glow. */
	exposure: number;
	contained: boolean;
	interactive: boolean;
	autoSplat: boolean;
	autoSplatInterval: number;
	pauseWhenHidden: boolean;
	splatOnMount: boolean;
	generateColor: () => ColorRGB;
	/**
	 * Multiplier a click applies to the (already intensity-scaled) colour
	 * `generateColor()` returns — `clickBoost(colorIntensity)` from
	 * fluid-shared, so the peak is the same whatever the intensity.
	 */
	clickBoost: number;
}

const WGSL = /* wgsl */ `
struct Uniforms {
	texelSize: vec2f,
	point: vec2f,
	color: vec4f,
	dt: f32,
	dissipation: f32,
	curlStrength: f32,
	clearValue: f32,
	aspect: f32,
	radius: f32,
	exposure: f32,
	shading: f32,
}

@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var smpLinear: sampler;
@group(0) @binding(2) var smpNearest: sampler;
@group(0) @binding(3) var tex0: texture_2d<f32>;
@group(0) @binding(4) var tex1: texture_2d<f32>;

struct VSOut {
	@builtin(position) pos: vec4f,
	@location(0) uv: vec2f,
}

@vertex
fn vs(@builtin(vertex_index) i: u32) -> VSOut {
	// Fullscreen triangle.
	var p = array<vec2f, 3>(vec2f(-1.0, -3.0), vec2f(-1.0, 1.0), vec2f(3.0, 1.0));
	var out: VSOut;
	out.pos = vec4f(p[i], 0.0, 1.0);
	// Negated y so uv row order matches texture row order (WebGPU NDC +Y is
	// up but texture v=0 is the top row) — without it every pass mirrors its
	// input vertically. Pointer texcoords use the same top-origin convention.
	out.uv = vec2f(p[i].x, -p[i].y) * 0.5 + 0.5;
	return out;
}

@fragment
fn fs_copy(in: VSOut) -> @location(0) vec4f {
	return textureSample(tex0, smpLinear, in.uv);
}

@fragment
fn fs_splat(in: VSOut) -> @location(0) vec4f {
	var p = in.uv - u.point;
	p.x = p.x * u.aspect;
	let splat = exp(-dot(p, p) / u.radius) * u.color.rgb;
	let base = textureSample(tex0, smpLinear, in.uv).rgb;
	// color.a is the click flag: a click splat lifts each texel to its own
	// profile instead of adding to it, so a burst of clicks paints the same
	// disc once instead of summing towards white and widening every click.
	let sum = select(base + splat, max(base, splat), u.color.a > 0.5);
	return vec4f(sum, 1.0);
}

@fragment
fn fs_curl(in: VSOut) -> @location(0) vec4f {
	let vL = in.uv - vec2f(u.texelSize.x, 0.0);
	let vR = in.uv + vec2f(u.texelSize.x, 0.0);
	let vT = in.uv + vec2f(0.0, u.texelSize.y);
	let vB = in.uv - vec2f(0.0, u.texelSize.y);
	let L = textureSample(tex0, smpLinear, vL).y;
	let R = textureSample(tex0, smpLinear, vR).y;
	let T = textureSample(tex0, smpLinear, vT).x;
	let B = textureSample(tex0, smpLinear, vB).x;
	let vorticity = R - L - T + B;
	return vec4f(0.5 * vorticity, 0.0, 0.0, 1.0);
}

@fragment
fn fs_vorticity(in: VSOut) -> @location(0) vec4f {
	let vL = in.uv - vec2f(u.texelSize.x, 0.0);
	let vR = in.uv + vec2f(u.texelSize.x, 0.0);
	let vT = in.uv + vec2f(0.0, u.texelSize.y);
	let vB = in.uv - vec2f(0.0, u.texelSize.y);
	let L = textureSample(tex1, smpNearest, vL).x;
	let R = textureSample(tex1, smpNearest, vR).x;
	let T = textureSample(tex1, smpNearest, vT).x;
	let B = textureSample(tex1, smpNearest, vB).x;
	let C = textureSample(tex1, smpNearest, in.uv).x;

	var force = 0.5 * vec2f(abs(T) - abs(B), abs(R) - abs(L));
	force = force / (length(force) + 0.0001);
	force = force * u.curlStrength * C;
	force.y = force.y * -1.0;

	var velocity = textureSample(tex0, smpLinear, in.uv).xy;
	velocity = velocity + force * u.dt;
	velocity = clamp(velocity, vec2f(-1000.0), vec2f(1000.0));
	return vec4f(velocity, 0.0, 1.0);
}

@fragment
fn fs_divergence(in: VSOut) -> @location(0) vec4f {
	let vL = in.uv - vec2f(u.texelSize.x, 0.0);
	let vR = in.uv + vec2f(u.texelSize.x, 0.0);
	let vT = in.uv + vec2f(0.0, u.texelSize.y);
	let vB = in.uv - vec2f(0.0, u.texelSize.y);
	var L = textureSample(tex0, smpLinear, vL).x;
	var R = textureSample(tex0, smpLinear, vR).x;
	var T = textureSample(tex0, smpLinear, vT).y;
	var B = textureSample(tex0, smpLinear, vB).y;

	let C = textureSample(tex0, smpLinear, in.uv).xy;
	if (vL.x < 0.0) { L = -C.x; }
	if (vR.x > 1.0) { R = -C.x; }
	if (vT.y > 1.0) { T = -C.y; }
	if (vB.y < 0.0) { B = -C.y; }

	let div = 0.5 * (R - L + T - B);
	return vec4f(div, 0.0, 0.0, 1.0);
}

@fragment
fn fs_clear(in: VSOut) -> @location(0) vec4f {
	return u.clearValue * textureSample(tex0, smpNearest, in.uv);
}

@fragment
fn fs_pressure(in: VSOut) -> @location(0) vec4f {
	let vL = in.uv - vec2f(u.texelSize.x, 0.0);
	let vR = in.uv + vec2f(u.texelSize.x, 0.0);
	let vT = in.uv + vec2f(0.0, u.texelSize.y);
	let vB = in.uv - vec2f(0.0, u.texelSize.y);
	let L = textureSample(tex0, smpNearest, vL).x;
	let R = textureSample(tex0, smpNearest, vR).x;
	let T = textureSample(tex0, smpNearest, vT).x;
	let B = textureSample(tex0, smpNearest, vB).x;
	let divergence = textureSample(tex1, smpNearest, in.uv).x;
	let pressure = (L + R + B + T - divergence) * 0.25;
	return vec4f(pressure, 0.0, 0.0, 1.0);
}

@fragment
fn fs_gradient(in: VSOut) -> @location(0) vec4f {
	let vL = in.uv - vec2f(u.texelSize.x, 0.0);
	let vR = in.uv + vec2f(u.texelSize.x, 0.0);
	let vT = in.uv + vec2f(0.0, u.texelSize.y);
	let vB = in.uv - vec2f(0.0, u.texelSize.y);
	let L = textureSample(tex0, smpNearest, vL).x;
	let R = textureSample(tex0, smpNearest, vR).x;
	let T = textureSample(tex0, smpNearest, vT).x;
	let B = textureSample(tex0, smpNearest, vB).x;
	var velocity = textureSample(tex1, smpLinear, in.uv).xy;
	velocity = velocity - vec2f(R - L, T - B);
	return vec4f(velocity, 0.0, 1.0);
}

@fragment
fn fs_advection(in: VSOut) -> @location(0) vec4f {
	let coord = in.uv - u.dt * textureSample(tex0, smpLinear, in.uv).xy * u.texelSize;
	let result = textureSample(tex1, smpLinear, coord);
	let decay = 1.0 + u.dissipation * u.dt;
	return result / decay;
}

@fragment
fn fs_display(in: VSOut) -> @location(0) vec4f {
	var c = textureSample(tex0, smpLinear, in.uv).rgb;

	// Neighbor samples are taken unconditionally and mixed by the shading
	// flag so texture sampling stays in uniform control flow.
	let vL = in.uv - vec2f(u.texelSize.x, 0.0);
	let vR = in.uv + vec2f(u.texelSize.x, 0.0);
	let vT = in.uv + vec2f(0.0, u.texelSize.y);
	let vB = in.uv - vec2f(0.0, u.texelSize.y);
	let lc = textureSample(tex0, smpLinear, vL).rgb;
	let rc = textureSample(tex0, smpLinear, vR).rgb;
	let tc = textureSample(tex0, smpLinear, vT).rgb;
	let bc = textureSample(tex0, smpLinear, vB).rgb;
	let dx = length(rc) - length(lc);
	let dy = length(tc) - length(bc);
	let n = normalize(vec3f(dx, dy, length(u.texelSize)));
	let l = vec3f(0.0, 0.0, 1.0);
	let diffuse = clamp(dot(n, l) + 0.7, 0.7, 1.0);
	c = c * mix(1.0, diffuse, u.shading);

	// The canvas color space keeps the sRGB transfer function even with a
	// float16 format (it only adds range/precision), so values are written
	// as-is like the WebGL path — no gamma conversion. The exposure boost
	// pushes encoded values above 1.0, which extended tone mapping renders
	// brighter than SDR white. Alpha stays clamped for premultiplied
	// compositing; color intentionally exceeds it for the HDR glow.
	let a = min(max(c.r, max(c.g, c.b)), 1.0);
	let boosted = max(c, vec3f(0.0)) * u.exposure;
	return vec4f(boosted, a);
}
`;

// Float offsets inside the 64-byte Uniforms struct.
const U_FLOATS = 16;
const OFF_TEXEL = 0;
const OFF_POINT = 2;
const OFF_COLOR = 4;
const OFF_DT = 8;
const OFF_DISSIPATION = 9;
const OFF_CURL = 10;
const OFF_CLEAR = 11;
const OFF_ASPECT = 12;
const OFF_RADIUS = 13;
const OFF_EXPOSURE = 14;
const OFF_SHADING = 15;

interface UniformValues {
	texelSize?: [number, number];
	point?: [number, number];
	/** rgb, plus an optional 4th component the splat pass reads as its click flag. */
	color?: [number, number, number] | [number, number, number, number];
	dt?: number;
	dissipation?: number;
	curlStrength?: number;
	clearValue?: number;
	aspect?: number;
	radius?: number;
	exposure?: number;
	shading?: number;
}

interface DoubleTex {
	read: GPUTexture;
	write: GPUTexture;
	readView: GPUTextureView;
	writeView: GPUTextureView;
	width: number;
	height: number;
	texelSizeX: number;
	texelSizeY: number;
	swap: () => void;
}

interface FluidEngine {
	/** `saturate` is the click mode: dye caps at `color` instead of adding to it. */
	splat: (
		x: number,
		y: number,
		dx: number,
		dy: number,
		color: ColorRGB,
		saturate?: boolean
	) => void;
	resizeIfNeeded: () => void;
	frame: (dt: number) => void;
	readonly lost: boolean;
	/** Whether the browser actually applied extended tone mapping (true HDR). */
	readonly extendedToneMapping: boolean;
	destroy: () => void;
}

function scaleByPixelRatio(input: number) {
	const pixelRatio = window.devicePixelRatio || 1;
	return Math.floor(input * pixelRatio);
}

async function createWebGpuFluid(
	canvas: HTMLCanvasElement,
	opts: WebGpuFluidOptions
): Promise<FluidEngine | null> {
	try {
		const gpu = navigator.gpu;
		if (!gpu) return null;
		const adapter = await gpu.requestAdapter();
		if (!adapter) return null;
		const device = await adapter.requestDevice();

		const format: GPUTextureFormat = "rgba16float";
		// `toneMapping` and `colorSpace` are ignored by browsers that do not
		// support them yet (WebIDL drops unknown dictionary members), in which
		// case output is clamped to SDR.
		const configuration = {
			device,
			format,
			alphaMode: "premultiplied",
			colorSpace: "display-p3",
			toneMapping: { mode: "extended" },
		} as GPUCanvasConfiguration;

		// Probe the configuration on a detached canvas first. Once a canvas
		// has vended a "webgpu" context it can never provide a WebGL one, so
		// claiming the visible canvas before knowing configure() succeeds
		// would break the advertised WebGL fallback.
		try {
			const probe = document.createElement("canvas").getContext("webgpu");
			if (!probe) {
				device.destroy();
				return null;
			}
			probe.configure(configuration);
			probe.unconfigure();
		} catch {
			device.destroy();
			return null;
		}

		const maybeContext = canvas.getContext("webgpu");
		if (!maybeContext) {
			device.destroy();
			return null;
		}
		const context: GPUCanvasContext = maybeContext;
		context.configure(configuration);

		// Browsers that do not support toneMapping drop the member, which
		// getConfiguration() makes observable. Surface it as data so callers can
		// tell an extended-tone-mapping canvas from a clamped fallback; whether
		// the display is HDR is checked separately by startWebGpuFluid.
		let extendedToneMapping = false;
		try {
			const applied = context.getConfiguration?.() as
				| (GPUCanvasConfiguration & { toneMapping?: { mode?: string } })
				| null;
			extendedToneMapping = applied?.toneMapping?.mode === "extended";
		} catch {
			// getConfiguration unsupported (e.g. Safari): assume clamped output.
		}

		let destroyed = false;
		let lost = false;
		device.lost.then(() => {
			lost = true;
		});

		const module = device.createShaderModule({ code: WGSL });

		const bindGroupLayout = device.createBindGroupLayout({
			entries: [
				{ binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
				{ binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: "filtering" } },
				{ binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: "filtering" } },
				{ binding: 3, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "float" } },
				{ binding: 4, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "float" } },
			],
		});
		const pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [bindGroupLayout] });

		function makePipeline(entryPoint: string, targetFormat: GPUTextureFormat) {
			return device.createRenderPipeline({
				layout: pipelineLayout,
				vertex: { module, entryPoint: "vs" },
				fragment: { module, entryPoint, targets: [{ format: targetFormat }] },
				primitive: { topology: "triangle-list" },
			});
		}

		const VEL_FORMAT: GPUTextureFormat = "rg16float";
		const SCALAR_FORMAT: GPUTextureFormat = "r16float";
		const DYE_FORMAT: GPUTextureFormat = "rgba16float";

		const pipelines = {
			splatVel: makePipeline("fs_splat", VEL_FORMAT),
			splatDye: makePipeline("fs_splat", DYE_FORMAT),
			curl: makePipeline("fs_curl", SCALAR_FORMAT),
			vorticity: makePipeline("fs_vorticity", VEL_FORMAT),
			divergence: makePipeline("fs_divergence", SCALAR_FORMAT),
			clear: makePipeline("fs_clear", SCALAR_FORMAT),
			pressure: makePipeline("fs_pressure", SCALAR_FORMAT),
			gradient: makePipeline("fs_gradient", VEL_FORMAT),
			advectVel: makePipeline("fs_advection", VEL_FORMAT),
			advectDye: makePipeline("fs_advection", DYE_FORMAT),
			display: makePipeline("fs_display", format),
			copyVel: makePipeline("fs_copy", VEL_FORMAT),
			copyDye: makePipeline("fs_copy", DYE_FORMAT),
		};

		const smpLinear = device.createSampler({
			magFilter: "linear",
			minFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge",
		});
		const smpNearest = device.createSampler({
			magFilter: "nearest",
			minFilter: "nearest",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge",
		});

		function makeUniformBuffer() {
			return device.createBuffer({
				size: U_FLOATS * 4,
				usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
			});
		}

		const uSplatVel = makeUniformBuffer();
		const uSplatDye = makeUniformBuffer();
		const uCurl = makeUniformBuffer();
		const uVorticity = makeUniformBuffer();
		const uDivergence = makeUniformBuffer();
		const uClear = makeUniformBuffer();
		const uPressure = makeUniformBuffer();
		const uGradient = makeUniformBuffer();
		const uAdvectVel = makeUniformBuffer();
		const uAdvectDye = makeUniformBuffer();
		const uDisplay = makeUniformBuffer();
		const uCopy = makeUniformBuffer();

		const scratch = new Float32Array(U_FLOATS);
		function writeUniforms(buffer: GPUBuffer, v: UniformValues) {
			scratch.fill(0);
			if (v.texelSize) {
				scratch[OFF_TEXEL] = v.texelSize[0];
				scratch[OFF_TEXEL + 1] = v.texelSize[1];
			}
			if (v.point) {
				scratch[OFF_POINT] = v.point[0];
				scratch[OFF_POINT + 1] = v.point[1];
			}
			if (v.color) {
				scratch[OFF_COLOR] = v.color[0];
				scratch[OFF_COLOR + 1] = v.color[1];
				scratch[OFF_COLOR + 2] = v.color[2];
				// Only the splat pass reads .a (as its click flag); it defaults off.
				scratch[OFF_COLOR + 3] = v.color[3] ?? 0;
			}
			scratch[OFF_DT] = v.dt ?? 0;
			scratch[OFF_DISSIPATION] = v.dissipation ?? 0;
			scratch[OFF_CURL] = v.curlStrength ?? 0;
			scratch[OFF_CLEAR] = v.clearValue ?? 0;
			scratch[OFF_ASPECT] = v.aspect ?? 1;
			scratch[OFF_RADIUS] = v.radius ?? 1;
			scratch[OFF_EXPOSURE] = v.exposure ?? 1;
			scratch[OFF_SHADING] = v.shading ?? 0;
			device.queue.writeBuffer(buffer, 0, scratch);
		}

		function makeTexture(w: number, h: number, texFormat: GPUTextureFormat) {
			return device.createTexture({
				size: { width: w, height: h },
				format: texFormat,
				usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
			});
		}

		function makeDoubleTex(w: number, h: number, texFormat: GPUTextureFormat): DoubleTex {
			const a = makeTexture(w, h, texFormat);
			const b = makeTexture(w, h, texFormat);
			const target: DoubleTex = {
				read: a,
				write: b,
				readView: a.createView(),
				writeView: b.createView(),
				width: w,
				height: h,
				texelSizeX: 1 / w,
				texelSizeY: 1 / h,
				swap() {
					const t = this.read;
					const tv = this.readView;
					this.read = this.write;
					this.readView = this.writeView;
					this.write = t;
					this.writeView = tv;
				},
			};
			return target;
		}

		// Bind groups are cached per (uniform buffer, texture views) combination
		// — the ping-pong swaps only cycle through a small finite set, and
		// recreating ~30 bind groups per frame (20 of them for the pressure
		// iterations) is measurable allocation/validation overhead. The cache
		// is cleared whenever textures are recreated (resize).
		const bindGroupCache = new Map<string, GPUBindGroup>();
		const resourceIds = new WeakMap<object, number>();
		let nextResourceId = 0;
		function idOf(resource: object): number {
			let id = resourceIds.get(resource);
			if (id === undefined) {
				id = nextResourceId++;
				resourceIds.set(resource, id);
			}
			return id;
		}
		function getBindGroup(uniforms: GPUBuffer, tex0: GPUTextureView, tex1: GPUTextureView) {
			const key = `${idOf(uniforms)}:${idOf(tex0)}:${idOf(tex1)}`;
			let bindGroup = bindGroupCache.get(key);
			if (!bindGroup) {
				bindGroup = device.createBindGroup({
					layout: bindGroupLayout,
					entries: [
						{ binding: 0, resource: { buffer: uniforms } },
						{ binding: 1, resource: smpLinear },
						{ binding: 2, resource: smpNearest },
						{ binding: 3, resource: tex0 },
						{ binding: 4, resource: tex1 },
					],
				});
				bindGroupCache.set(key, bindGroup);
			}
			return bindGroup;
		}

		function runPass(
			encoder: GPUCommandEncoder,
			pipeline: GPURenderPipeline,
			uniforms: GPUBuffer,
			tex0: GPUTextureView,
			tex1: GPUTextureView,
			target: GPUTextureView
		) {
			const bindGroup = getBindGroup(uniforms, tex0, tex1);
			const pass = encoder.beginRenderPass({
				colorAttachments: [
					{
						view: target,
						loadOp: "clear",
						storeOp: "store",
						clearValue: { r: 0, g: 0, b: 0, a: 0 },
					},
				],
			});
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, bindGroup);
			pass.draw(3);
			pass.end();
		}

		// --- Simulation state ---
		let dye: DoubleTex | null = null;
		let velocity: DoubleTex | null = null;
		let pressureTex: DoubleTex | null = null;
		let divergenceTex: GPUTexture | null = null;
		let divergenceView: GPUTextureView | null = null;
		let curlTex: GPUTexture | null = null;
		let curlView: GPUTextureView | null = null;

		function initTextures() {
			const simRes = getSimResolution(opts.simResolution, canvas.width, canvas.height);
			const dyeRes = getSimResolution(opts.dyeResolution, canvas.width, canvas.height);

			const oldDye = dye;
			const oldVelocity = velocity;

			// Canvas resize that leaves grid sizes unchanged (aspect-preserving):
			// keep the existing textures (mirrors resizeDoubleFBO's early-out).
			if (
				oldDye &&
				oldVelocity &&
				oldDye.width === dyeRes.width &&
				oldDye.height === dyeRes.height &&
				oldVelocity.width === simRes.width &&
				oldVelocity.height === simRes.height
			) {
				return;
			}

			const newDye = makeDoubleTex(dyeRes.width, dyeRes.height, DYE_FORMAT);
			const newVelocity = makeDoubleTex(simRes.width, simRes.height, VEL_FORMAT);

			// Preserve existing fluid across resizes by resampling the old
			// read textures into the new ones (mirrors resizeDoubleFBO).
			if (oldDye && oldVelocity) {
				writeUniforms(uCopy, {});
				const encoder = device.createCommandEncoder();
				runPass(
					encoder,
					pipelines.copyDye,
					uCopy,
					oldDye.readView,
					oldDye.readView,
					newDye.readView
				);
				runPass(
					encoder,
					pipelines.copyVel,
					uCopy,
					oldVelocity.readView,
					oldVelocity.readView,
					newVelocity.readView
				);
				device.queue.submit([encoder.finish()]);
				oldDye.read.destroy();
				oldDye.write.destroy();
				oldVelocity.read.destroy();
				oldVelocity.write.destroy();
			}

			dye = newDye;
			velocity = newVelocity;

			// Cached bind groups reference the destroyed texture views.
			bindGroupCache.clear();

			pressureTex?.read.destroy();
			pressureTex?.write.destroy();
			divergenceTex?.destroy();
			curlTex?.destroy();
			pressureTex = makeDoubleTex(simRes.width, simRes.height, SCALAR_FORMAT);
			divergenceTex = makeTexture(simRes.width, simRes.height, SCALAR_FORMAT);
			divergenceView = divergenceTex.createView();
			curlTex = makeTexture(simRes.width, simRes.height, SCALAR_FORMAT);
			curlView = curlTex.createView();
		}

		function resizeIfNeeded() {
			if (destroyed || lost) return;
			const width = scaleByPixelRatio(canvas.clientWidth);
			const height = scaleByPixelRatio(canvas.clientHeight);
			if (width > 0 && height > 0 && (canvas.width !== width || canvas.height !== height)) {
				canvas.width = width;
				canvas.height = height;
				initTextures();
			}
		}

		function splat(
			x: number,
			y: number,
			dx: number,
			dy: number,
			color: ColorRGB,
			saturate = false
		) {
			if (destroyed || lost || !velocity || !dye) return;
			let radius = correctRadius(opts.splatRadius / 100, canvas.width, canvas.height);
			if (opts.contained) {
				radius = scaleRadiusForContainer(radius, canvas.clientHeight, window.innerHeight);
			}
			const aspect = canvas.width / canvas.height;

			writeUniforms(uSplatVel, {
				point: [x, y],
				color: [dx, dy, 0],
				aspect,
				radius,
			});
			writeUniforms(uSplatDye, {
				point: [x, y],
				color: [color.r, color.g, color.b, saturate ? 1 : 0],
				aspect,
				radius,
			});

			const encoder = device.createCommandEncoder();
			runPass(
				encoder,
				pipelines.splatVel,
				uSplatVel,
				velocity.readView,
				velocity.readView,
				velocity.writeView
			);
			velocity.swap();
			runPass(encoder, pipelines.splatDye, uSplatDye, dye.readView, dye.readView, dye.writeView);
			dye.swap();
			device.queue.submit([encoder.finish()]);
		}

		function frame(dt: number) {
			if (destroyed || lost || !velocity || !dye || !pressureTex || !divergenceView || !curlView) {
				return;
			}

			const velTexel: [number, number] = [velocity.texelSizeX, velocity.texelSizeY];
			writeUniforms(uCurl, { texelSize: velTexel });
			writeUniforms(uVorticity, { texelSize: velTexel, curlStrength: opts.curl, dt });
			writeUniforms(uDivergence, { texelSize: velTexel });
			writeUniforms(uClear, { clearValue: opts.pressure });
			writeUniforms(uPressure, { texelSize: velTexel });
			writeUniforms(uGradient, { texelSize: velTexel });
			writeUniforms(uAdvectVel, {
				texelSize: velTexel,
				dt,
				dissipation: opts.velocityDissipation,
			});
			writeUniforms(uAdvectDye, {
				texelSize: velTexel,
				dt,
				dissipation: opts.densityDissipation,
			});
			writeUniforms(uDisplay, {
				texelSize: [1 / canvas.width, 1 / canvas.height],
				exposure: opts.exposure,
				shading: opts.shading ? 1 : 0,
			});

			const encoder = device.createCommandEncoder();

			runPass(encoder, pipelines.curl, uCurl, velocity.readView, velocity.readView, curlView);

			runPass(
				encoder,
				pipelines.vorticity,
				uVorticity,
				velocity.readView,
				curlView,
				velocity.writeView
			);
			velocity.swap();

			runPass(
				encoder,
				pipelines.divergence,
				uDivergence,
				velocity.readView,
				velocity.readView,
				divergenceView
			);

			runPass(
				encoder,
				pipelines.clear,
				uClear,
				pressureTex.readView,
				pressureTex.readView,
				pressureTex.writeView
			);
			pressureTex.swap();

			for (let i = 0; i < opts.pressureIterations; i++) {
				runPass(
					encoder,
					pipelines.pressure,
					uPressure,
					pressureTex.readView,
					divergenceView,
					pressureTex.writeView
				);
				pressureTex.swap();
			}

			runPass(
				encoder,
				pipelines.gradient,
				uGradient,
				pressureTex.readView,
				velocity.readView,
				velocity.writeView
			);
			velocity.swap();

			runPass(
				encoder,
				pipelines.advectVel,
				uAdvectVel,
				velocity.readView,
				velocity.readView,
				velocity.writeView
			);
			velocity.swap();

			runPass(
				encoder,
				pipelines.advectDye,
				uAdvectDye,
				velocity.readView,
				dye.readView,
				dye.writeView
			);
			dye.swap();

			runPass(
				encoder,
				pipelines.display,
				uDisplay,
				dye.readView,
				dye.readView,
				context.getCurrentTexture().createView()
			);

			device.queue.submit([encoder.finish()]);
		}

		initTextures();

		return {
			splat,
			resizeIfNeeded,
			frame,
			get lost() {
				return lost;
			},
			extendedToneMapping,
			destroy() {
				destroyed = true;
				device.destroy();
			},
		};
	} catch {
		return null;
	}
}

/**
 * Full WebGPU setup for FluidCursor: engine + pointer wiring + rAF loop +
 * visibility pause + auto splats. Resolves with a {@link FluidCursorHandle}
 * (augmented with `cleanup`), or with `null` when WebGPU is unavailable
 * (caller falls back to the WebGL path).
 *
 * Handle coordinates are top-left origin in [0,1]; WebGPU texcoords already
 * use a top-origin convention, so no Y flip happens here (the WebGL path owns
 * its own flip).
 */
export async function startWebGpuFluid(
	canvas: HTMLCanvasElement,
	opts: WebGpuFluidOptions
): Promise<(FluidCursorHandle & { cleanup(): void }) | null> {
	const maybeEngine = await createWebGpuFluid(canvas, opts);
	if (!maybeEngine) return null;
	const engine: FluidEngine = maybeEngine;

	// Non-empty by construction: index 0 is the real pointer for the life of
	// the engine, autopilot only ever appends.
	const pointers: [Pointer, ...Pointer[]] = [pointerPrototype()];
	// Dedicated synthetic pointer driven programmatically through the handle. It
	// lives alongside the mouse pointer in the same list, so updateFrame splats
	// both and the two inputs coexist. Created on first programmatic use, so a
	// consumer that never drives the handle costs nothing.
	let autopilotPointer: Pointer | null = null;
	let penWasUp = true;
	function ensureAutopilotPointer(): Pointer {
		if (!autopilotPointer) {
			autopilotPointer = pointerPrototype();
			pointers.push(autopilotPointer);
		}
		return autopilotPointer;
	}

	let animationFrameId = 0;
	let lastUpdateTime = Date.now();
	let colorUpdateTimer = 0;
	let isVisible = true;
	let stopped = false;

	// --- Pointer position mapping (mirrors the WebGL path) ---
	let canvasRectCache: DOMRect | null = null;
	function updateCanvasRectCache() {
		if (opts.contained) canvasRectCache = canvas.getBoundingClientRect();
	}
	function getCanvasPos(clientX: number, clientY: number): { x: number; y: number } {
		if (opts.contained) {
			if (!canvasRectCache) updateCanvasRectCache();
			const rect = canvasRectCache!;
			return {
				x: scaleByPixelRatio(clientX - rect.left),
				y: scaleByPixelRatio(clientY - rect.top),
			};
		}
		return { x: scaleByPixelRatio(clientX), y: scaleByPixelRatio(clientY) };
	}

	function updatePointerDownData(pointer: Pointer, id: number, posX: number, posY: number) {
		pointer.id = id;
		pointer.down = true;
		pointer.moved = false;
		pointer.texcoordX = posX / canvas.width;
		pointer.texcoordY = posY / canvas.height;
		pointer.prevTexcoordX = pointer.texcoordX;
		pointer.prevTexcoordY = pointer.texcoordY;
		pointer.deltaX = 0;
		pointer.deltaY = 0;
		pointer.color = opts.generateColor();
	}

	function updatePointerMoveData(pointer: Pointer, posX: number, posY: number, color: ColorRGB) {
		pointer.prevTexcoordX = pointer.texcoordX;
		pointer.prevTexcoordY = pointer.texcoordY;
		pointer.texcoordX = posX / canvas.width;
		pointer.texcoordY = posY / canvas.height;
		pointer.deltaX = correctDeltaX(
			pointer.texcoordX - pointer.prevTexcoordX,
			canvas.width,
			canvas.height
		);
		pointer.deltaY = correctDeltaY(
			pointer.texcoordY - pointer.prevTexcoordY,
			canvas.width,
			canvas.height
		);
		pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
		pointer.color = color;
	}

	function splatPointer(pointer: Pointer) {
		const dx = pointer.deltaX * opts.splatForce;
		const dy = pointer.deltaY * opts.splatForce;
		engine.splat(pointer.texcoordX, pointer.texcoordY, dx, dy, pointer.color);
	}

	function clickSplat(pointer: Pointer) {
		// COPY, never scale in place: with `fluidColor` / `fluidColors` set,
		// generateColor() hands back the cached palette object itself, and scaling
		// that multiplied the palette again on every click.
		const base = opts.generateColor();
		const color = {
			r: base.r * opts.clickBoost,
			g: base.g * opts.clickBoost,
			b: base.b * opts.clickBoost,
		};
		const dx = 10 * (Math.random() - 0.5);
		const dy = 30 * (Math.random() - 0.5);
		// Saturating: a burst of clicks on one spot pools at this colour rather
		// than summing towards white (a click has next to no velocity).
		engine.splat(pointer.texcoordX, pointer.texcoordY, dx, dy, color, true);
	}

	function multipleSplats(steps: number) {
		// Simulate a cursor sweep along a random arc — each step on its own
		// frame so the velocity field has time to evolve between injections.
		const angle = Math.random() * Math.PI * 2;
		const cx = 0.25 + Math.random() * 0.5;
		const cy = 0.25 + Math.random() * 0.5;
		const arcSpan = Math.PI * (0.8 + Math.random() * 0.8);
		let i = 0;

		function step() {
			if (stopped || i >= steps) return;
			const t = i / Math.max(1, steps - 1);
			const a = angle + t * arcSpan;
			const r = 0.15 + 0.05 * Math.sin(t * Math.PI);
			const x = cx + Math.cos(a) * r;
			const y = cy + Math.sin(a) * r;
			const color = opts.generateColor();
			engine.splat(
				x,
				y,
				-Math.sin(a) * opts.splatForce * 0.5,
				Math.cos(a) * opts.splatForce * 0.5,
				color
			);
			i++;
			if (i < steps) requestAnimationFrame(step);
		}
		requestAnimationFrame(step);
	}

	// --- Frame loop (same ordering as the WebGL path: resize, colors,
	// inputs, then simulation step + render) ---
	function updateFrame() {
		if (stopped || !isVisible) return;
		// Device loss (GPU reset, driver update): stop the loop instead of
		// spinning on a dead device. The effect simply disappears.
		if (engine.lost) return;
		const now = Date.now();
		const dt = Math.min((now - lastUpdateTime) / 1000, 0.016666);
		lastUpdateTime = now;

		engine.resizeIfNeeded();

		colorUpdateTimer += dt * opts.colorUpdateSpeed;
		if (colorUpdateTimer >= 1) {
			colorUpdateTimer = colorUpdateTimer % 1;
			pointers.forEach((p) => {
				// The synthetic pointer's color belongs to the handle: pulling from
				// the generator here would advance the shared palette index twice per
				// update and overwrite explicit stroke colors.
				if (p === autopilotPointer) return;
				p.color = opts.generateColor();
			});
		}

		for (const p of pointers) {
			if (p.moved) {
				p.moved = false;
				splatPointer(p);
			}
		}

		engine.frame(dt);
		animationFrameId = requestAnimationFrame(updateFrame);
	}

	// --- Event listeners ---
	function handleMouseDown(e: MouseEvent) {
		const pointer = pointers[0];
		const { x: posX, y: posY } = getCanvasPos(e.clientX, e.clientY);
		updatePointerDownData(pointer, -1, posX, posY);
		clickSplat(pointer);
	}

	// The release half of mousedown / touchstart — `down` used to latch true for
	// the life of the engine.
	function handlePointerUp() {
		pointers[0].down = false;
	}

	function handleFirstMouseMove(e: MouseEvent) {
		const pointer = pointers[0];
		const { x: posX, y: posY } = getCanvasPos(e.clientX, e.clientY);
		updatePointerMoveData(pointer, posX, posY, opts.generateColor());
		document.body.removeEventListener("mousemove", handleFirstMouseMove);
	}

	function handleMouseMove(e: MouseEvent) {
		const pointer = pointers[0];
		const { x: posX, y: posY } = getCanvasPos(e.clientX, e.clientY);
		updatePointerMoveData(pointer, posX, posY, pointer.color);
	}

	function handleFirstTouchStart(e: TouchEvent) {
		const touches = e.targetTouches;
		const pointer = pointers[0];
		for (let i = 0; i < touches.length; i++) {
			const touch = touches[i];
			if (!touch) continue;
			const { x: posX, y: posY } = getCanvasPos(touch.clientX, touch.clientY);
			updatePointerDownData(pointer, touch.identifier, posX, posY);
		}
		document.body.removeEventListener("touchstart", handleFirstTouchStart);
	}

	function handleTouchStart(e: TouchEvent) {
		const touches = e.targetTouches;
		const pointer = pointers[0];
		for (let i = 0; i < touches.length; i++) {
			const touch = touches[i];
			if (!touch) continue;
			const { x: posX, y: posY } = getCanvasPos(touch.clientX, touch.clientY);
			updatePointerDownData(pointer, touch.identifier, posX, posY);
		}
	}

	function handleTouchMove(e: TouchEvent) {
		const touches = e.targetTouches;
		const pointer = pointers[0];
		for (let i = 0; i < touches.length; i++) {
			const touch = touches[i];
			if (!touch) continue;
			const { x: posX, y: posY } = getCanvasPos(touch.clientX, touch.clientY);
			updatePointerMoveData(pointer, posX, posY, pointer.color);
		}
	}

	if (opts.contained) {
		window.addEventListener("resize", updateCanvasRectCache, { passive: true });
		window.addEventListener("scroll", updateCanvasRectCache, { passive: true });
		updateCanvasRectCache();
	}

	if (opts.interactive) {
		window.addEventListener("mousedown", handleMouseDown);
		window.addEventListener("mouseup", handlePointerUp);
		document.body.addEventListener("mousemove", handleFirstMouseMove);
		window.addEventListener("mousemove", handleMouseMove);
		document.body.addEventListener("touchstart", handleFirstTouchStart, { passive: true });
		window.addEventListener("touchstart", handleTouchStart, { passive: true });
		window.addEventListener("touchmove", handleTouchMove, { passive: true });
		window.addEventListener("touchend", handlePointerUp);
		window.addEventListener("touchcancel", handlePointerUp);
	}

	let observer: IntersectionObserver | null = null;
	if (opts.pauseWhenHidden) {
		observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (!entry) return;
				const wasVisible = isVisible;
				isVisible = entry.isIntersecting;
				if (isVisible && !wasVisible && !stopped) {
					lastUpdateTime = Date.now();
					animationFrameId = requestAnimationFrame(updateFrame);
				}
			},
			{ threshold: 0 }
		);
		observer.observe(canvas);
	}

	updateFrame();
	if (opts.splatOnMount) multipleSplats(Math.floor(Math.random() * 6) + 10);

	let autoSplatTimer: ReturnType<typeof setInterval> | null = null;
	if (opts.autoSplat) {
		autoSplatTimer = setInterval(() => {
			engine.splat(
				Math.random(),
				Math.random(),
				(Math.random() - 0.5) * 200,
				(Math.random() - 0.5) * 200,
				opts.generateColor()
			);
		}, opts.autoSplatInterval);
	}

	// Extended tone mapping only proves the browser kept the configuration — an
	// SDR display still clamps the output — so "webgpu-hdr" requires both. The
	// display state is sampled once here and does not follow the window to
	// another monitor.
	const hdrDisplay =
		typeof window !== "undefined" && typeof window.matchMedia === "function"
			? window.matchMedia("(dynamic-range: high)").matches
			: false;
	const renderLevel: FluidRenderLevel =
		engine.extendedToneMapping && hdrDisplay ? "webgpu-hdr" : "webgpu-sdr";

	return {
		/**
		 * x,y in [0,1], top-left origin. WebGPU texcoords are already top-origin,
		 * so the coordinates pass straight through.
		 */
		moveTo(x: number, y: number, color?: ColorRGB) {
			const pointer = ensureAutopilotPointer();
			const posX = x * canvas.width;
			const posY = y * canvas.height;
			if (penWasUp) {
				// First move of a new stroke: reposition only (mirrors
				// updatePointerDownData) so the jump from the previous stroke's
				// end never draws a connecting streak.
				penWasUp = false;
				pointer.down = true;
				pointer.moved = false;
				pointer.texcoordX = posX / canvas.width;
				pointer.texcoordY = posY / canvas.height;
				pointer.prevTexcoordX = pointer.texcoordX;
				pointer.prevTexcoordY = pointer.texcoordY;
				pointer.deltaX = 0;
				pointer.deltaY = 0;
				// A stroke with no explicit color takes a fresh generated one, as a
				// real pointer-down does: the prototype's black would inject
				// invisible dye.
				pointer.color = color ?? opts.generateColor();
				return;
			}
			updatePointerMoveData(pointer, posX, posY, color ?? pointer.color);
		},
		penUp() {
			// `moved` is deliberately left alone: updateFrame consumes and clears it
			// on the next frame, so clearing it here would swallow the final segment
			// of a stroke finished synchronously before that frame.
			penWasUp = true;
			if (autopilotPointer) autopilotPointer.down = false;
		},
		/** No Y flip on the WebGPU path. */
		burst(x: number, y: number, dx: number, dy: number, color: ColorRGB) {
			engine.splat(x, y, dx, dy, color);
		},
		renderLevel,
		cleanup() {
			stopped = true;
			cancelAnimationFrame(animationFrameId);
			if (observer) observer.disconnect();
			if (autoSplatTimer) clearInterval(autoSplatTimer);
			if (opts.interactive) {
				window.removeEventListener("mousedown", handleMouseDown);
				window.removeEventListener("mouseup", handlePointerUp);
				document.body.removeEventListener("mousemove", handleFirstMouseMove);
				window.removeEventListener("mousemove", handleMouseMove);
				document.body.removeEventListener("touchstart", handleFirstTouchStart);
				window.removeEventListener("touchstart", handleTouchStart);
				window.removeEventListener("touchmove", handleTouchMove);
				window.removeEventListener("touchend", handlePointerUp);
				window.removeEventListener("touchcancel", handlePointerUp);
			}
			if (opts.contained) {
				window.removeEventListener("resize", updateCanvasRectCache);
				window.removeEventListener("scroll", updateCanvasRectCache);
			}
			engine.destroy();
		},
	};
}

export interface FluidCursorProps {
	simResolution?: number;
	dyeResolution?: number;
	captureResolution?: number;
	densityDissipation?: number;
	velocityDissipation?: number;
	pressure?: number;
	pressureIterations?: number;
	curl?: number;
	splatRadius?: number;
	splatForce?: number;
	shading?: boolean;
	colorUpdateSpeed?: number;
	backColor?: ColorRGB | string;
	transparent?: boolean;
	fluidColor?: string;
	fluidColors?: string[];
	colorIntensity?: number;
	className?: string;
	autoSplat?: boolean;
	autoSplatInterval?: number;
	interactive?: boolean;
	pauseWhenHidden?: boolean;
	splatOnMount?: boolean;
	allowMultiple?: boolean;
	contained?: boolean;
	hdr?: boolean;
	hdrBoost?: number;
	/**
	 * Experimental: render the fluid as a retro ordered-dither bitmap.
	 * The dye is snapped to a chunky pixel grid and each color channel is
	 * quantized against a procedural 4x4 Bayer matrix, so dot density
	 * encodes brightness while hues are preserved. Forces the WebGL
	 * renderer (`hdr` is ignored while set). Applied at mount, like the
	 * other simulation props.
	 */
	dither?: boolean;
	/** Size of one dithered pixel in CSS pixels (minimum 1). */
	ditherPixelSize?: number;
	/** Color levels per channel in dither mode, clamped to [2, 16]. */
	ditherLevels?: number;
	/**
	 * Called once the fluid engine is live, with an imperative handle to
	 * drive the simulation programmatically (trace a path via
	 * `moveTo`/`penUp`, fire a one-off `burst`) and read back the actual
	 * `renderLevel`. Pair with `interactive={false}` to drive it entirely
	 * without a real cursor.
	 */
	onReady?: (handle: FluidCursorHandle) => void;
}

/** The reduced-motion preference as the browser reports it right now. */
function prefersReducedMotionNow(): boolean {
	return (
		typeof window !== "undefined" &&
		typeof window.matchMedia === "function" &&
		window.matchMedia(REDUCED_MOTION_QUERY).matches
	);
}

export function FluidCursor({
	simResolution = 128,
	dyeResolution = 1440,
	captureResolution = 512,
	densityDissipation = 3.5,
	velocityDissipation = 2,
	pressure = 0.1,
	pressureIterations = 20,
	curl = 3,
	splatRadius = 0.2,
	splatForce = 6000,
	shading = true,
	colorUpdateSpeed = 10,
	backColor = { r: 0.5, g: 0, b: 0 },
	transparent = true,
	fluidColor,
	fluidColors,
	colorIntensity = 0.15,
	className = "",
	autoSplat = false,
	autoSplatInterval = 1500,
	interactive = true,
	pauseWhenHidden = true,
	splatOnMount = false,
	allowMultiple = false,
	contained = true,
	hdr = false,
	hdrBoost = 1.5,
	dither = false,
	ditherPixelSize = 3,
	ditherLevels = 4,
	onReady,
}: FluidCursorProps) {
	// The Svelte source derives these with plain `const`s in the instance
	// script, so they are computed once at init and a later prop change never
	// re-derives them. A lazy state initializer reproduces that exactly — and
	// keeps the invalid-hex warning from `hexToRgb` firing once per instance
	// instead of on every re-render.
	const [derived] = useState(() => {
		const clampedColorIntensity = Math.max(0, Math.min(1, colorIntensity));
		return {
			clampedColorIntensity,
			// A click's extra brightness, capped so it never compounds
			// colorIntensity into the dither pass's clamp — see clickBoost().
			clickColorBoost: clickBoost(clampedColorIntensity),
			clampedHdrBoost: Math.max(1, Math.min(4, hdrBoost)),
			clampedDitherPixelSize: Math.max(1, ditherPixelSize),
			clampedDitherLevels: Math.max(2, Math.min(16, Math.floor(ditherLevels))),
			resolvedBackColor: (typeof backColor === "string"
				? hexToRgb(backColor)
				: backColor) as ColorRGB,
		};
	});

	const canvasRef = useRef<HTMLCanvasElement>(null);

	// `prefers-reduced-motion: reduce` means no simulation at all: no engine,
	// so no rAF loop, no pointer listeners and no GPU objects. The layer stays
	// as an empty, pointer-transparent canvas. A live change of the preference
	// stops or starts the simulation without a remount.
	const reducedMotion = useReducedMotion();

	// Singleton registry and monotonic mount counter, so an async (WebGPU)
	// startup that finishes out of order cannot let an older instance destroy
	// a newer one.
	//
	// Per-instance, matching the Svelte source: it declares both in the
	// instance `<script>` rather than `<script module>`, so each component owns
	// its own pair and no instance ever sees another's cleanup. `allowMultiple`
	// is therefore inert on both sides. The bug is ported deliberately
	// (PORTING.md: port the bug, note it) — fixing it here would silently make
	// a second `<FluidCursor />` destroy the first in React and not in Svelte.
	const activeInstanceRef = useRef<(() => void) | null>(null);
	const mountCounterRef = useRef(0);

	// Cached pre-scaled colors to avoid re-parsing hex on every splat.
	const colorCacheRef = useRef<{
		colorIndex: number;
		cachedFluidColorHex: string | undefined;
		cachedFluidColor: ColorRGB | null;
		cachedFluidColorsRef: string[] | undefined;
		cachedFluidColorsScaled: ColorRGB[];
	}>({
		colorIndex: 0,
		cachedFluidColorHex: undefined,
		cachedFluidColor: null,
		cachedFluidColorsRef: undefined,
		cachedFluidColorsScaled: [],
	});

	// The props the running engine re-reads on every frame, mirroring the
	// Svelte source's reactive prop getters: `generateColor` reads the colors
	// on every splat, `notifyReady` re-checks `onReady`, and the WebGL pointer
	// mapping reads `contained`. Every other prop is captured when the mount
	// effect runs, exactly as `onMount`'s `config` object freezes it.
	const fluidColorRef = useLiveRef(fluidColor);
	const fluidColorsRef = useLiveRef(fluidColors);
	const containedRef = useLiveRef(contained);
	const onReadyRef = useLiveRef(onReady);

	function getScaledColor(hex: string): ColorRGB {
		const { r, g, b } = hexToRgb(hex);
		// Frozen: these objects are cached and handed out by reference to every
		// pointer and every click, so an in-place `color.r *= …` downstream would
		// scale the palette itself — the freeze turns that into a TypeError at
		// the culprit instead of a fluid that brightens forever.
		return Object.freeze({
			r: r * derived.clampedColorIntensity,
			g: g * derived.clampedColorIntensity,
			b: b * derived.clampedColorIntensity,
		});
	}

	function getCachedFluidColor(hex: string): ColorRGB {
		const cache = colorCacheRef.current;
		if (cache.cachedFluidColor === null || cache.cachedFluidColorHex !== hex) {
			cache.cachedFluidColorHex = hex;
			cache.cachedFluidColor = getScaledColor(hex);
		}
		return cache.cachedFluidColor;
	}

	function getCachedFluidColors(colors: string[]): ColorRGB[] {
		const cache = colorCacheRef.current;
		if (cache.cachedFluidColorsRef !== colors) {
			cache.cachedFluidColorsRef = colors;
			cache.cachedFluidColorsScaled = colors.map((hex) => getScaledColor(hex));
		}
		return cache.cachedFluidColorsScaled;
	}

	function generateColor(): ColorRGB {
		const cache = colorCacheRef.current;
		if (fluidColorRef.current) {
			return getCachedFluidColor(fluidColorRef.current);
		}
		const palette = fluidColorsRef.current;
		if (palette && palette.length > 0) {
			const colors = getCachedFluidColors(palette);
			const idx = cache.colorIndex % colors.length;
			cache.colorIndex++;
			return colors[idx]!;
		}
		const c = HSVtoRGB(Math.random(), 1.0, 1.0);
		c.r *= derived.clampedColorIntensity;
		c.g *= derived.clampedColorIntensity;
		c.b *= derived.clampedColorIntensity;
		return c;
	}

	// Singleton wiring shared by the WebGL and WebGPU paths.
	function registerInstance(cleanup: () => void): () => void {
		if (!allowMultiple) {
			if (activeInstanceRef.current) {
				if (isDev()) {
					console.warn(
						"[FluidCursor] Destroying previous instance. Only one instance is allowed by default. Use `allowMultiple={true}` to opt out of singleton behavior."
					);
				}
				activeInstanceRef.current();
			}
			activeInstanceRef.current = cleanup;
			return () => {
				cleanup();
				if (activeInstanceRef.current === cleanup) {
					activeInstanceRef.current = null;
				}
			};
		}
		return cleanup;
	}

	// Inert handle for environments where no renderer came up at all, so a
	// consumer waiting on onReady can tell "unsupported" from "still starting".
	const noRendererHandle: FluidCursorHandle = {
		moveTo() {},
		penUp() {},
		burst() {},
		renderLevel: "none",
	};

	// Hand the handle to the consumer. Guarded because the WebGPU path invokes
	// this inside its startup promise chain: an exception from the callback would
	// otherwise be caught as a WebGPU setup failure, retrying WebGL on a canvas
	// already claimed by WebGPU and dropping the registered cleanup. Re-thrown
	// asynchronously so it still surfaces as an unhandled error.
	function notifyReady(handle: FluidCursorHandle) {
		const callback = onReadyRef.current;
		if (!callback) return;
		try {
			callback(handle);
		} catch (error) {
			queueMicrotask(() => {
				throw error;
			});
		}
	}

	// Mount-only, exactly like the Svelte `onMount`: every simulation prop is
	// captured here and a later change is ignored until the component is
	// re-keyed. The reduced-motion preference is the one dependency: it stops
	// the fluid (reduce on) or starts it afresh (reduce off). Re-running on
	// anything else would tear down the GL context and restart the fluid on
	// every unrelated re-render.
	//
	// The live media state is read as well: on a hydrated page the hook still
	// answers with its server value (`false`) during this first passive flush,
	// and only learns the real preference in its own effect, which schedules a
	// re-render. Without this read, reduce-on would start the engine once
	// (context, frame, listeners, onReady) just to tear it down again.
	useEffect(() => {
		if (reducedMotion || prefersReducedMotionNow()) return;
		const canvasNode = canvasRef.current;
		if (!canvasNode) return;
		// Re-bound with an explicit non-null type: `startWebGl` below is a
		// hoisted function declaration, and TypeScript does not carry an outer
		// null check into one.
		const canvas: HTMLCanvasElement = canvasNode;

		const mountToken = ++mountCounterRef.current;
		const pointers = [pointerPrototype()];

		const config = {
			SIM_RESOLUTION: simResolution,
			DYE_RESOLUTION: dyeResolution,
			CAPTURE_RESOLUTION: captureResolution,
			DENSITY_DISSIPATION: densityDissipation,
			VELOCITY_DISSIPATION: velocityDissipation,
			PRESSURE: pressure,
			PRESSURE_ITERATIONS: pressureIterations,
			CURL: curl,
			SPLAT_RADIUS: splatRadius,
			SPLAT_FORCE: splatForce,
			SHADING: shading,
			COLOR_UPDATE_SPEED: colorUpdateSpeed,
			PAUSED: false,
			BACK_COLOR: derived.resolvedBackColor,
			TRANSPARENT: transparent,
			DITHER: dither,
			DITHER_PIXEL_SIZE: derived.clampedDitherPixelSize,
			DITHER_LEVELS: derived.clampedDitherLevels,
		};

		// HDR path: WebGPU engine (rgba16float backbuffer, display-p3,
		// extended tone mapping). Falls back to the WebGL path below when
		// WebGPU is unavailable or initialization fails.
		if (hdr && !dither && typeof navigator !== "undefined" && "gpu" in navigator) {
			let disposed = false;
			let activeCleanup: (() => void) | null = null;
			startWebGpuFluid(canvas, {
				simResolution: config.SIM_RESOLUTION,
				dyeResolution: config.DYE_RESOLUTION,
				densityDissipation: config.DENSITY_DISSIPATION,
				velocityDissipation: config.VELOCITY_DISSIPATION,
				pressure: config.PRESSURE,
				pressureIterations: config.PRESSURE_ITERATIONS,
				curl: config.CURL,
				splatRadius: config.SPLAT_RADIUS,
				splatForce: config.SPLAT_FORCE,
				shading: config.SHADING,
				colorUpdateSpeed: config.COLOR_UPDATE_SPEED,
				exposure: derived.clampedHdrBoost,
				contained,
				interactive,
				autoSplat,
				autoSplatInterval,
				pauseWhenHidden,
				splatOnMount,
				generateColor,
				clickBoost: derived.clickColorBoost,
			})
				.then((handle) => {
					if (disposed) {
						handle?.cleanup();
						return;
					}
					// A newer singleton instance mounted while we were starting up:
					// registering now would destroy it (newest-mount-wins would
					// invert). Discard this stale completion instead.
					if (!allowMultiple && mountToken !== mountCounterRef.current) {
						handle?.cleanup();
						return;
					}
					if (!handle) {
						// WebGPU unavailable: the WebGL fallback surfaces its own
						// handle through onReady.
						activeCleanup = startWebGl() ?? null;
						return;
					}
					activeCleanup = registerInstance(handle.cleanup);
					notifyReady(handle);
				})
				.catch((error: unknown) => {
					// Unexpected failure while wiring the WebGPU path: fall back
					// to WebGL instead of leaving a permanently blank canvas.
					if (isDev()) {
						console.warn("[FluidCursor] WebGPU setup failed, falling back to WebGL:", error);
					}
					if (!disposed) activeCleanup = startWebGl() ?? null;
				});
			return () => {
				disposed = true;
				activeCleanup?.();
			};
		}

		return startWebGl();

		// WebGL engine path (default, and fallback when WebGPU is missing).
		function startWebGl(): (() => void) | undefined {
			// Every GL object the engine allocates registers its own deleter here so
			// `cleanup()` can hand the memory back. React runs the mount effect,
			// its cleanup and the effect again against the SAME <canvas> under
			// StrictMode and Fast Refresh, and `getContext` then returns the SAME
			// context: without these deletes the first engine's textures,
			// framebuffers, programs and shaders stay owned by a live context with
			// nothing left in JS referencing them, so the page holds two full
			// simulations' worth of GPU memory for its whole lifetime. The context
			// itself is deliberately NOT lost here (`WEBGL_lose_context`) — the
			// canvas is reused by the next mount, and a lost context cannot serve
			// it without an explicit restore.
			const glDisposers: Array<() => void> = [];
			// Wide-gamut probe result, surfaced through the handle's renderLevel.
			let renderLevel: FluidRenderLevel = "webgl-sdr";
			// Dedicated synthetic pointer driven programmatically through the
			// handle. It lives alongside the mouse pointer in the same list, so
			// applyInputs splats both and the two inputs coexist. Only created
			// when a consumer asked for the handle: an unused extra pointer would
			// still consume the shared fluidColors sequence in updateColors.
			const autopilotPointer = onReady ? pointerPrototype() : null;
			if (autopilotPointer) pointers.push(autopilotPointer);
			let penWasUp = true;

			// Get WebGL context
			const context = getWebGLContext(canvas);
			if (!context.gl || !context.ext) {
				// No renderer at all (WebGPU already failed if it was tried).
				notifyReady(noRendererHandle);
				return;
			}

			// These are guaranteed non-null after the check above
			const gl = context.gl;
			const ext = context.ext;

			// If no linear filtering, reduce resolution
			if (!ext.supportLinearFiltering) {
				config.DYE_RESOLUTION = 256;
				config.SHADING = false;
			}

			function getWebGLContext(canvas: HTMLCanvasElement) {
				const params = {
					alpha: true,
					depth: false,
					stencil: false,
					antialias: false,
					preserveDrawingBuffer: false,
				};

				let gl = canvas.getContext("webgl2", params) as WebGL2RenderingContext | null;

				if (!gl) {
					gl = (canvas.getContext("webgl", params) ||
						canvas.getContext("experimental-webgl", params)) as WebGL2RenderingContext | null;
				}

				if (!gl) {
					console.error("Unable to initialize WebGL.");
					return { gl: null, ext: null };
				}

				// HDR fallback: wide-gamut backbuffer when the WebGPU engine is
				// unavailable. Colors are reinterpreted in P3 (more saturated).
				// The property is read back because assigning an unsupported color
				// space silently leaves the buffer in sRGB.
				if (hdr && "drawingBufferColorSpace" in gl) {
					try {
						gl.drawingBufferColorSpace = "display-p3";
						if (gl.drawingBufferColorSpace === "display-p3") {
							renderLevel = "webgl-p3";
						}
					} catch {
						// Unsupported color space: buffer stays sRGB.
					}
					if (isDev()) {
						console.info(
							renderLevel === "webgl-p3"
								? "[FluidCursor] HDR level: webgl-p3 (wide gamut fallback)"
								: "[FluidCursor] HDR level: webgl-sdr (display-p3 drawing buffer rejected)"
						);
					}
				}

				const isWebGL2 = "drawBuffers" in gl;

				let supportLinearFiltering = false;
				let halfFloat = null;

				if (isWebGL2) {
					(gl as WebGL2RenderingContext).getExtension("EXT_color_buffer_float");
					supportLinearFiltering = !!(gl as WebGL2RenderingContext).getExtension(
						"OES_texture_float_linear"
					);
				} else {
					halfFloat = gl.getExtension("OES_texture_half_float");
					supportLinearFiltering = !!gl.getExtension("OES_texture_half_float_linear");
				}

				gl.clearColor(0, 0, 0, 1);

				const halfFloatTexType = isWebGL2
					? (gl as WebGL2RenderingContext).HALF_FLOAT
					: (halfFloat && halfFloat.HALF_FLOAT_OES) || 0;

				let formatRGBA: { internalFormat: number; format: number } | null;
				let formatRG: { internalFormat: number; format: number } | null;
				let formatR: { internalFormat: number; format: number } | null;

				if (isWebGL2) {
					formatRGBA = getSupportedFormat(
						gl,
						(gl as WebGL2RenderingContext).RGBA16F,
						gl.RGBA,
						halfFloatTexType
					);
					formatRG = getSupportedFormat(
						gl,
						(gl as WebGL2RenderingContext).RG16F,
						(gl as WebGL2RenderingContext).RG,
						halfFloatTexType
					);
					formatR = getSupportedFormat(
						gl,
						(gl as WebGL2RenderingContext).R16F,
						(gl as WebGL2RenderingContext).RED,
						halfFloatTexType
					);
				} else {
					formatRGBA = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
					formatRG = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
					formatR = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
				}

				return {
					gl,
					ext: {
						formatRGBA,
						formatRG,
						formatR,
						halfFloatTexType,
						supportLinearFiltering,
					},
				};
			}

			function getSupportedFormat(
				gl: WebGLRenderingContext | WebGL2RenderingContext,
				internalFormat: number,
				format: number,
				type: number
			): { internalFormat: number; format: number } | null {
				if (!supportRenderTextureFormat(gl, internalFormat, format, type)) {
					if ("drawBuffers" in gl) {
						const gl2 = gl as WebGL2RenderingContext;
						switch (internalFormat) {
							case gl2.R16F:
								return getSupportedFormat(gl2, gl2.RG16F, gl2.RG, type);
							case gl2.RG16F:
								return getSupportedFormat(gl2, gl2.RGBA16F, gl2.RGBA, type);
							default:
								return null;
						}
					}
					return null;
				}
				return { internalFormat, format };
			}

			function supportRenderTextureFormat(
				gl: WebGLRenderingContext | WebGL2RenderingContext,
				internalFormat: number,
				format: number,
				type: number
			) {
				const texture = gl.createTexture();
				if (!texture) return false;
				glDisposers.push(() => gl.deleteTexture(texture));

				gl.bindTexture(gl.TEXTURE_2D, texture);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
				gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

				const fbo = gl.createFramebuffer();
				if (!fbo) return false;
				glDisposers.push(() => gl.deleteFramebuffer(fbo));

				gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
				gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
				const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
				return status === gl.FRAMEBUFFER_COMPLETE;
			}

			function hashCode(s: string) {
				if (!s.length) return 0;
				let hash = 0;
				for (let i = 0; i < s.length; i++) {
					hash = (hash << 5) - hash + s.charCodeAt(i);
					hash |= 0;
				}
				return hash;
			}

			function addKeywords(source: string, keywords: string[] | null) {
				if (!keywords) return source;
				let keywordsString = "";
				for (const keyword of keywords) {
					keywordsString += `#define ${keyword}
`;
				}
				return keywordsString + source;
			}

			function compileShader(
				type: number,
				source: string,
				keywords: string[] | null = null
			): WebGLShader | null {
				const shaderSource = addKeywords(source, keywords);
				const shader = gl.createShader(type);
				if (!shader) return null;
				glDisposers.push(() => gl.deleteShader(shader));
				gl.shaderSource(shader, shaderSource);
				gl.compileShader(shader);
				return shader;
			}

			function createProgram(
				vertexShader: WebGLShader | null,
				fragmentShader: WebGLShader | null
			): WebGLProgram | null {
				if (!vertexShader || !fragmentShader) return null;
				const program = gl.createProgram();
				if (!program) return null;
				glDisposers.push(() => gl.deleteProgram(program));
				gl.attachShader(program, vertexShader);
				gl.attachShader(program, fragmentShader);
				gl.linkProgram(program);
				return program;
			}

			function getUniforms(program: WebGLProgram) {
				const uniforms: Record<string, WebGLUniformLocation | null> = {};
				const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
				for (let i = 0; i < uniformCount; i++) {
					const uniformInfo = gl.getActiveUniform(program, i);
					if (uniformInfo) {
						uniforms[uniformInfo.name] = gl.getUniformLocation(program, uniformInfo.name);
					}
				}
				return uniforms;
			}

			class Program {
				program: WebGLProgram | null;
				uniforms: Record<string, WebGLUniformLocation | null>;

				constructor(vertexShader: WebGLShader | null, fragmentShader: WebGLShader | null) {
					this.program = createProgram(vertexShader, fragmentShader);
					this.uniforms = this.program ? getUniforms(this.program) : {};
				}

				bind() {
					if (this.program) gl.useProgram(this.program);
				}
			}

			class Material {
				vertexShader: WebGLShader | null;
				fragmentShaderSource: string;
				programs: Record<number, WebGLProgram | null>;
				activeProgram: WebGLProgram | null;
				uniforms: Record<string, WebGLUniformLocation | null>;

				constructor(vertexShader: WebGLShader | null, fragmentShaderSource: string) {
					this.vertexShader = vertexShader;
					this.fragmentShaderSource = fragmentShaderSource;
					this.programs = {};
					this.activeProgram = null;
					this.uniforms = {};
				}

				setKeywords(keywords: string[]) {
					let hash = 0;
					for (const kw of keywords) {
						hash += hashCode(kw);
					}
					let program = this.programs[hash];
					if (program == null) {
						const fragmentShader = compileShader(
							gl.FRAGMENT_SHADER,
							this.fragmentShaderSource,
							keywords
						);
						program = createProgram(this.vertexShader, fragmentShader);
						this.programs[hash] = program;
					}
					if (program === this.activeProgram) return;
					if (program) {
						this.uniforms = getUniforms(program);
					}
					this.activeProgram = program;
				}

				bind() {
					if (this.activeProgram) {
						gl.useProgram(this.activeProgram);
					}
				}
			}

			// Shaders
			const baseVertexShader = compileShader(
				gl.VERTEX_SHADER,
				`
			precision highp float;
			attribute vec2 aPosition;
			varying vec2 vUv;
			varying vec2 vL;
			varying vec2 vR;
			varying vec2 vT;
			varying vec2 vB;
			uniform vec2 texelSize;

			void main () {
				vUv = aPosition * 0.5 + 0.5;
				vL = vUv - vec2(texelSize.x, 0.0);
				vR = vUv + vec2(texelSize.x, 0.0);
				vT = vUv + vec2(0.0, texelSize.y);
				vB = vUv - vec2(0.0, texelSize.y);
				gl_Position = vec4(aPosition, 0.0, 1.0);
			}
		`
			);

			const copyShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision mediump float;
			precision mediump sampler2D;
			varying highp vec2 vUv;
			uniform sampler2D uTexture;

			void main () {
				gl_FragColor = texture2D(uTexture, vUv);
			}
		`
			);

			const clearShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision mediump float;
			precision mediump sampler2D;
			varying highp vec2 vUv;
			uniform sampler2D uTexture;
			uniform float value;

			void main () {
				gl_FragColor = value * texture2D(uTexture, vUv);
			}
		`
			);

			const displayShaderSource = `
			precision highp float;
			precision highp sampler2D;
			varying vec2 vUv;
			varying vec2 vL;
			varying vec2 vR;
			varying vec2 vT;
			varying vec2 vB;
			uniform sampler2D uTexture;
			uniform vec2 texelSize;
			#ifdef DITHERING
			uniform float uDitherPixel;
			uniform float uDitherLevels;
			#endif

			vec3 linearToGamma (vec3 color) {
				color = max(color, vec3(0));
				return max(1.055 * pow(color, vec3(0.416666667)) - 0.055, vec3(0));
			}

			#ifdef DITHERING
			// Recursive ordered-dither thresholds (4x4 Bayer, 16 levels).
			// GLSL ES 1.00-safe: floor/fract arithmetic only — no arrays,
			// no integer ops, no dynamic indexing.
			float bayer2 (vec2 a) {
				a = floor(a);
				return fract(a.x * 0.5 + a.y * a.y * 0.75);
			}

			float bayer4 (vec2 a) {
				return bayer2(a * 0.5) * 0.25 + bayer2(a);
			}
			#endif

			void main () {
			#ifdef DITHERING
				// One cell = one chunky pixel: every fragment in the cell samples
				// the dye at the cell center and shares one Bayer threshold, so
				// the cell renders as a solid square dot.
				vec2 cell = floor(gl_FragCoord.xy / uDitherPixel);
				vec2 uv = (cell + 0.5) * uDitherPixel * texelSize;
				vec3 c = clamp(texture2D(uTexture, uv).rgb, 0.0, 1.0);

				float steps = uDitherLevels - 1.0;
				c = floor(c * steps + bayer4(cell)) / steps;

				// Alpha from the quantized color: cells that quantize to black
				// stay fully transparent, so dot density encodes brightness
				// with no grey haze over the background.
				float a = max(c.r, max(c.g, c.b));
				gl_FragColor = vec4(c, a);
			#else
				vec3 c = texture2D(uTexture, vUv).rgb;
				#ifdef SHADING
					vec3 lc = texture2D(uTexture, vL).rgb;
					vec3 rc = texture2D(uTexture, vR).rgb;
					vec3 tc = texture2D(uTexture, vT).rgb;
					vec3 bc = texture2D(uTexture, vB).rgb;

					float dx = length(rc) - length(lc);
					float dy = length(tc) - length(bc);

					vec3 n = normalize(vec3(dx, dy, length(texelSize)));
					vec3 l = vec3(0.0, 0.0, 1.0);

					float diffuse = clamp(dot(n, l) + 0.7, 0.7, 1.0);
					c *= diffuse;
				#endif

				float a = max(c.r, max(c.g, c.b));
				gl_FragColor = vec4(c, a);
			#endif
			}
		`;

			const splatShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision highp float;
			precision highp sampler2D;
			varying vec2 vUv;
			uniform sampler2D uTarget;
			uniform float aspectRatio;
			uniform vec3 color;
			uniform vec2 point;
			uniform float radius;
			uniform float saturate;

			void main () {
				vec2 p = vUv - point.xy;
				p.x *= aspectRatio;
				vec3 splat = exp(-dot(p, p) / radius) * color;
				vec3 base = texture2D(uTarget, vUv).xyz;
				// A click splat lifts each texel to its own profile instead of adding
				// to it: what is already there never rises past what one click would
				// leave at that spot, so a burst of clicks paints the same disc once
				// instead of summing towards white and widening with every click.
				vec3 sum = saturate > 0.5 ? max(base, splat) : base + splat;
				gl_FragColor = vec4(sum, 1.0);
			}
		`
			);

			const advectionShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision highp float;
			precision highp sampler2D;
			varying vec2 vUv;
			uniform sampler2D uVelocity;
			uniform sampler2D uSource;
			uniform vec2 texelSize;
			uniform vec2 dyeTexelSize;
			uniform float dt;
			uniform float dissipation;

			vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
				vec2 st = uv / tsize - 0.5;
				vec2 iuv = floor(st);
				vec2 fuv = fract(st);

				vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
				vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
				vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
				vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);

				return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
			}

			void main () {
				#ifdef MANUAL_FILTERING
					vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
					vec4 result = bilerp(uSource, coord, dyeTexelSize);
				#else
					vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
					vec4 result = texture2D(uSource, coord);
				#endif
				float decay = 1.0 + dissipation * dt;
				gl_FragColor = result / decay;
			}
		`,
				ext.supportLinearFiltering ? null : ["MANUAL_FILTERING"]
			);

			const divergenceShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision mediump float;
			precision mediump sampler2D;
			varying highp vec2 vUv;
			varying highp vec2 vL;
			varying highp vec2 vR;
			varying highp vec2 vT;
			varying highp vec2 vB;
			uniform sampler2D uVelocity;

			void main () {
				float L = texture2D(uVelocity, vL).x;
				float R = texture2D(uVelocity, vR).x;
				float T = texture2D(uVelocity, vT).y;
				float B = texture2D(uVelocity, vB).y;

				vec2 C = texture2D(uVelocity, vUv).xy;
				if (vL.x < 0.0) { L = -C.x; }
				if (vR.x > 1.0) { R = -C.x; }
				if (vT.y > 1.0) { T = -C.y; }
				if (vB.y < 0.0) { B = -C.y; }

				float div = 0.5 * (R - L + T - B);
				gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
			}
		`
			);

			const curlShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision mediump float;
			precision mediump sampler2D;
			varying highp vec2 vUv;
			varying highp vec2 vL;
			varying highp vec2 vR;
			varying highp vec2 vT;
			varying highp vec2 vB;
			uniform sampler2D uVelocity;

			void main () {
				float L = texture2D(uVelocity, vL).y;
				float R = texture2D(uVelocity, vR).y;
				float T = texture2D(uVelocity, vT).x;
				float B = texture2D(uVelocity, vB).x;
				float vorticity = R - L - T + B;
				gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
			}
		`
			);

			const vorticityShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision highp float;
			precision highp sampler2D;
			varying vec2 vUv;
			varying vec2 vL;
			varying vec2 vR;
			varying vec2 vT;
			varying vec2 vB;
			uniform sampler2D uVelocity;
			uniform sampler2D uCurl;
			uniform float curl;
			uniform float dt;

			void main () {
				float L = texture2D(uCurl, vL).x;
				float R = texture2D(uCurl, vR).x;
				float T = texture2D(uCurl, vT).x;
				float B = texture2D(uCurl, vB).x;
				float C = texture2D(uCurl, vUv).x;

				vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
				force /= length(force) + 0.0001;
				force *= curl * C;
				force.y *= -1.0;

				vec2 velocity = texture2D(uVelocity, vUv).xy;
				velocity += force * dt;
				velocity = min(max(velocity, -1000.0), 1000.0);
				gl_FragColor = vec4(velocity, 0.0, 1.0);
			}
		`
			);

			const pressureShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision mediump float;
			precision mediump sampler2D;
			varying highp vec2 vUv;
			varying highp vec2 vL;
			varying highp vec2 vR;
			varying highp vec2 vT;
			varying highp vec2 vB;
			uniform sampler2D uPressure;
			uniform sampler2D uDivergence;

			void main () {
				float L = texture2D(uPressure, vL).x;
				float R = texture2D(uPressure, vR).x;
				float T = texture2D(uPressure, vT).x;
				float B = texture2D(uPressure, vB).x;
				float C = texture2D(uPressure, vUv).x;
				float divergence = texture2D(uDivergence, vUv).x;
				float pressure = (L + R + B + T - divergence) * 0.25;
				gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
			}
		`
			);

			const gradientSubtractShader = compileShader(
				gl.FRAGMENT_SHADER,
				`
			precision mediump float;
			precision mediump sampler2D;
			varying highp vec2 vUv;
			varying highp vec2 vL;
			varying highp vec2 vR;
			varying highp vec2 vT;
			varying highp vec2 vB;
			uniform sampler2D uPressure;
			uniform sampler2D uVelocity;

			void main () {
				float L = texture2D(uPressure, vL).x;
				float R = texture2D(uPressure, vR).x;
				float T = texture2D(uPressure, vT).x;
				float B = texture2D(uPressure, vB).x;
				vec2 velocity = texture2D(uVelocity, vUv).xy;
				velocity.xy -= vec2(R - L, T - B);
				gl_FragColor = vec4(velocity, 0.0, 1.0);
			}
		`
			);

			// Fullscreen Triangles
			interface FBO {
				texture: WebGLTexture;
				fbo: WebGLFramebuffer;
				width: number;
				height: number;
				texelSizeX: number;
				texelSizeY: number;
				attach: (id: number) => number;
			}

			interface DoubleFBO {
				width: number;
				height: number;
				texelSizeX: number;
				texelSizeY: number;
				read: FBO;
				write: FBO;
				swap: () => void;
			}

			const blit = (() => {
				const buffer = gl.createBuffer()!;
				glDisposers.push(() => gl.deleteBuffer(buffer));
				gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
				gl.bufferData(
					gl.ARRAY_BUFFER,
					new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
					gl.STATIC_DRAW
				);
				const elemBuffer = gl.createBuffer()!;
				glDisposers.push(() => gl.deleteBuffer(elemBuffer));
				gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elemBuffer);
				gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
				gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
				gl.enableVertexAttribArray(0);

				return (target: FBO | null, doClear = false) => {
					if (!gl) return;
					if (!target) {
						gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
						gl.bindFramebuffer(gl.FRAMEBUFFER, null);
					} else {
						gl.viewport(0, 0, target.width, target.height);
						gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
					}
					if (doClear) {
						gl.clearColor(0, 0, 0, 1);
						gl.clear(gl.COLOR_BUFFER_BIT);
					}
					gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
				};
			})();

			// FBO variables
			let dye: DoubleFBO;
			let velocity: DoubleFBO;
			let divergenceFBO: FBO;
			let curlFBO: FBO;
			let pressureFBO: DoubleFBO;

			// WebGL Programs
			const copyProgram = new Program(baseVertexShader, copyShader);
			const clearProgram = new Program(baseVertexShader, clearShader);
			const splatProgram = new Program(baseVertexShader, splatShader);
			const advectionProgram = new Program(baseVertexShader, advectionShader);
			const divergenceProgram = new Program(baseVertexShader, divergenceShader);
			const curlProgram = new Program(baseVertexShader, curlShader);
			const vorticityProgram = new Program(baseVertexShader, vorticityShader);
			const pressureProgram = new Program(baseVertexShader, pressureShader);
			const gradienSubtractProgram = new Program(baseVertexShader, gradientSubtractShader);
			const displayMaterial = new Material(baseVertexShader, displayShaderSource);

			// FBO creation
			function createFBO(
				w: number,
				h: number,
				internalFormat: number,
				format: number,
				type: number,
				param: number
			): FBO {
				gl.activeTexture(gl.TEXTURE0);
				const texture = gl.createTexture()!;
				glDisposers.push(() => gl.deleteTexture(texture));
				gl.bindTexture(gl.TEXTURE_2D, texture);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
				gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);
				const fbo = gl.createFramebuffer()!;
				glDisposers.push(() => gl.deleteFramebuffer(fbo));
				gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
				gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
				gl.viewport(0, 0, w, h);
				gl.clear(gl.COLOR_BUFFER_BIT);

				const texelSizeX = 1 / w;
				const texelSizeY = 1 / h;

				return {
					texture,
					fbo,
					width: w,
					height: h,
					texelSizeX,
					texelSizeY,
					attach(id: number) {
						gl.activeTexture(gl.TEXTURE0 + id);
						gl.bindTexture(gl.TEXTURE_2D, texture);
						return id;
					},
				};
			}

			function createDoubleFBO(
				w: number,
				h: number,
				internalFormat: number,
				format: number,
				type: number,
				param: number
			): DoubleFBO {
				const fbo1 = createFBO(w, h, internalFormat, format, type, param);
				const fbo2 = createFBO(w, h, internalFormat, format, type, param);
				return {
					width: w,
					height: h,
					texelSizeX: fbo1.texelSizeX,
					texelSizeY: fbo1.texelSizeY,
					read: fbo1,
					write: fbo2,
					swap() {
						const tmp = this.read;
						this.read = this.write;
						this.write = tmp;
					},
				};
			}

			function resizeFBO(
				target: FBO,
				w: number,
				h: number,
				internalFormat: number,
				format: number,
				type: number,
				param: number
			) {
				const newFBO = createFBO(w, h, internalFormat, format, type, param);
				copyProgram.bind();
				if (copyProgram.uniforms.uTexture)
					gl.uniform1i(copyProgram.uniforms.uTexture, target.attach(0));
				blit(newFBO, false);
				return newFBO;
			}

			function resizeDoubleFBO(
				target: DoubleFBO,
				w: number,
				h: number,
				internalFormat: number,
				format: number,
				type: number,
				param: number
			) {
				if (target.width === w && target.height === h) return target;
				target.read = resizeFBO(target.read, w, h, internalFormat, format, type, param);
				target.write = createFBO(w, h, internalFormat, format, type, param);
				target.width = w;
				target.height = h;
				target.texelSizeX = 1 / w;
				target.texelSizeY = 1 / h;
				return target;
			}

			function initFramebuffers() {
				const simRes = getResolution(config.SIM_RESOLUTION);
				const dyeRes = getResolution(config.DYE_RESOLUTION);

				const texType = ext.halfFloatTexType;
				const rgba = ext.formatRGBA!;
				const rg = ext.formatRG!;
				const r = ext.formatR!;
				const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
				gl.disable(gl.BLEND);

				if (!dye) {
					dye = createDoubleFBO(
						dyeRes.width,
						dyeRes.height,
						rgba.internalFormat,
						rgba.format,
						texType,
						filtering
					);
				} else {
					dye = resizeDoubleFBO(
						dye,
						dyeRes.width,
						dyeRes.height,
						rgba.internalFormat,
						rgba.format,
						texType,
						filtering
					);
				}

				if (!velocity) {
					velocity = createDoubleFBO(
						simRes.width,
						simRes.height,
						rg.internalFormat,
						rg.format,
						texType,
						filtering
					);
				} else {
					velocity = resizeDoubleFBO(
						velocity,
						simRes.width,
						simRes.height,
						rg.internalFormat,
						rg.format,
						texType,
						filtering
					);
				}

				divergenceFBO = createFBO(
					simRes.width,
					simRes.height,
					r.internalFormat,
					r.format,
					texType,
					gl.NEAREST
				);
				curlFBO = createFBO(
					simRes.width,
					simRes.height,
					r.internalFormat,
					r.format,
					texType,
					gl.NEAREST
				);
				pressureFBO = createDoubleFBO(
					simRes.width,
					simRes.height,
					r.internalFormat,
					r.format,
					texType,
					gl.NEAREST
				);
			}

			function updateKeywords() {
				const displayKeywords: string[] = [];
				if (config.SHADING) displayKeywords.push("SHADING");
				if (config.DITHER) displayKeywords.push("DITHERING");
				displayMaterial.setKeywords(displayKeywords);
			}

			function getResolution(resolution: number) {
				const w = gl.drawingBufferWidth;
				const h = gl.drawingBufferHeight;
				const aspectRatio = w / h;
				const aspect = aspectRatio < 1 ? 1 / aspectRatio : aspectRatio;
				const min = Math.round(resolution);
				const max = Math.round(resolution * aspect);
				if (w > h) {
					return { width: max, height: min };
				}
				return { width: min, height: max };
			}

			function scaleByPixelRatio(input: number) {
				const pixelRatio = window.devicePixelRatio || 1;
				return Math.floor(input * pixelRatio);
			}

			let canvasRectCache: DOMRect | null = null;
			function updateCanvasRectCache() {
				if (containedRef.current && canvas) canvasRectCache = canvas.getBoundingClientRect();
			}
			if (contained) {
				window.addEventListener("resize", updateCanvasRectCache, { passive: true });
				window.addEventListener("scroll", updateCanvasRectCache, { passive: true });
				updateCanvasRectCache();
			}

			function getCanvasPos(clientX: number, clientY: number): { x: number; y: number } {
				if (containedRef.current) {
					if (!canvasRectCache) updateCanvasRectCache();
					const rect = canvasRectCache!;
					return {
						x: scaleByPixelRatio(clientX - rect.left),
						y: scaleByPixelRatio(clientY - rect.top),
					};
				}
				return { x: scaleByPixelRatio(clientX), y: scaleByPixelRatio(clientY) };
			}

			// Simulation Setup
			updateKeywords();
			initFramebuffers();

			let lastUpdateTime = Date.now();
			let colorUpdateTimer = 0.0;
			let animationFrameId: number;

			let isVisible = true;

			function updateFrame() {
				if (!isVisible) return;
				const dt = calcDeltaTime();
				if (resizeCanvas()) initFramebuffers();
				updateColors(dt);
				applyInputs();
				step(dt);
				render(null);
				animationFrameId = requestAnimationFrame(updateFrame);
			}

			function calcDeltaTime() {
				const now = Date.now();
				let dt = (now - lastUpdateTime) / 1000;
				dt = Math.min(dt, 0.016666);
				lastUpdateTime = now;
				return dt;
			}

			function resizeCanvas() {
				const width = scaleByPixelRatio(canvas.clientWidth);
				const height = scaleByPixelRatio(canvas.clientHeight);
				if (canvas.width !== width || canvas.height !== height) {
					canvas.width = width;
					canvas.height = height;
					return true;
				}
				return false;
			}

			function updateColors(dt: number) {
				colorUpdateTimer += dt * config.COLOR_UPDATE_SPEED;
				if (colorUpdateTimer >= 1) {
					colorUpdateTimer = wrap(colorUpdateTimer, 0, 1);
					pointers.forEach((p) => {
						// The synthetic pointer's color belongs to the handle: pulling
						// from the generator here would advance the shared fluidColors
						// index twice per update and overwrite explicit stroke colors.
						if (p === autopilotPointer) return;
						p.color = generateColor();
					});
				}
			}

			function applyInputs() {
				for (const p of pointers) {
					if (p.moved) {
						p.moved = false;
						splatPointer(p);
					}
				}
			}

			function step(dt: number) {
				gl.disable(gl.BLEND);

				// Curl
				curlProgram.bind();
				if (curlProgram.uniforms.texelSize) {
					gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
				}
				if (curlProgram.uniforms.uVelocity) {
					gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
				}
				blit(curlFBO);

				// Vorticity
				vorticityProgram.bind();
				if (vorticityProgram.uniforms.texelSize) {
					gl.uniform2f(
						vorticityProgram.uniforms.texelSize,
						velocity.texelSizeX,
						velocity.texelSizeY
					);
				}
				if (vorticityProgram.uniforms.uVelocity) {
					gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
				}
				if (vorticityProgram.uniforms.uCurl) {
					gl.uniform1i(vorticityProgram.uniforms.uCurl, curlFBO.attach(1));
				}
				if (vorticityProgram.uniforms.curl) {
					gl.uniform1f(vorticityProgram.uniforms.curl, config.CURL);
				}
				if (vorticityProgram.uniforms.dt) {
					gl.uniform1f(vorticityProgram.uniforms.dt, dt);
				}
				blit(velocity.write);
				velocity.swap();

				// Divergence
				divergenceProgram.bind();
				if (divergenceProgram.uniforms.texelSize) {
					gl.uniform2f(
						divergenceProgram.uniforms.texelSize,
						velocity.texelSizeX,
						velocity.texelSizeY
					);
				}
				if (divergenceProgram.uniforms.uVelocity) {
					gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
				}
				blit(divergenceFBO);

				// Clear pressure
				clearProgram.bind();
				if (clearProgram.uniforms.uTexture) {
					gl.uniform1i(clearProgram.uniforms.uTexture, pressureFBO.read.attach(0));
				}
				if (clearProgram.uniforms.value) {
					gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE);
				}
				blit(pressureFBO.write);
				pressureFBO.swap();

				// Pressure
				pressureProgram.bind();
				if (pressureProgram.uniforms.texelSize) {
					gl.uniform2f(
						pressureProgram.uniforms.texelSize,
						velocity.texelSizeX,
						velocity.texelSizeY
					);
				}
				if (pressureProgram.uniforms.uDivergence) {
					gl.uniform1i(pressureProgram.uniforms.uDivergence, divergenceFBO.attach(0));
				}
				for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
					if (pressureProgram.uniforms.uPressure) {
						gl.uniform1i(pressureProgram.uniforms.uPressure, pressureFBO.read.attach(1));
					}
					blit(pressureFBO.write);
					pressureFBO.swap();
				}

				// Gradient Subtract
				gradienSubtractProgram.bind();
				if (gradienSubtractProgram.uniforms.texelSize) {
					gl.uniform2f(
						gradienSubtractProgram.uniforms.texelSize,
						velocity.texelSizeX,
						velocity.texelSizeY
					);
				}
				if (gradienSubtractProgram.uniforms.uPressure) {
					gl.uniform1i(gradienSubtractProgram.uniforms.uPressure, pressureFBO.read.attach(0));
				}
				if (gradienSubtractProgram.uniforms.uVelocity) {
					gl.uniform1i(gradienSubtractProgram.uniforms.uVelocity, velocity.read.attach(1));
				}
				blit(velocity.write);
				velocity.swap();

				// Advection - velocity
				advectionProgram.bind();
				if (advectionProgram.uniforms.texelSize) {
					gl.uniform2f(
						advectionProgram.uniforms.texelSize,
						velocity.texelSizeX,
						velocity.texelSizeY
					);
				}
				if (!ext.supportLinearFiltering && advectionProgram.uniforms.dyeTexelSize) {
					gl.uniform2f(
						advectionProgram.uniforms.dyeTexelSize,
						velocity.texelSizeX,
						velocity.texelSizeY
					);
				}
				const velocityId = velocity.read.attach(0);
				if (advectionProgram.uniforms.uVelocity) {
					gl.uniform1i(advectionProgram.uniforms.uVelocity, velocityId);
				}
				if (advectionProgram.uniforms.uSource) {
					gl.uniform1i(advectionProgram.uniforms.uSource, velocityId);
				}
				if (advectionProgram.uniforms.dt) {
					gl.uniform1f(advectionProgram.uniforms.dt, dt);
				}
				if (advectionProgram.uniforms.dissipation) {
					gl.uniform1f(advectionProgram.uniforms.dissipation, config.VELOCITY_DISSIPATION);
				}
				blit(velocity.write);
				velocity.swap();

				// Advection - dye
				if (!ext.supportLinearFiltering && advectionProgram.uniforms.dyeTexelSize) {
					gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
				}
				if (advectionProgram.uniforms.uVelocity) {
					gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
				}
				if (advectionProgram.uniforms.uSource) {
					gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1));
				}
				if (advectionProgram.uniforms.dissipation) {
					gl.uniform1f(advectionProgram.uniforms.dissipation, config.DENSITY_DISSIPATION);
				}
				blit(dye.write);
				dye.swap();
			}

			function render(target: FBO | null) {
				gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
				gl.enable(gl.BLEND);
				drawDisplay(target);
			}

			function drawDisplay(target: FBO | null) {
				const width = target ? target.width : gl.drawingBufferWidth;
				const height = target ? target.height : gl.drawingBufferHeight;
				displayMaterial.bind();
				if ((config.SHADING || config.DITHER) && displayMaterial.uniforms.texelSize) {
					gl.uniform2f(displayMaterial.uniforms.texelSize, 1 / width, 1 / height);
				}
				if (displayMaterial.uniforms.uTexture) {
					gl.uniform1i(displayMaterial.uniforms.uTexture, dye.read.attach(0));
				}
				if (config.DITHER) {
					if (displayMaterial.uniforms.uDitherPixel) {
						gl.uniform1f(
							displayMaterial.uniforms.uDitherPixel,
							config.DITHER_PIXEL_SIZE * (window.devicePixelRatio || 1)
						);
					}
					if (displayMaterial.uniforms.uDitherLevels) {
						gl.uniform1f(displayMaterial.uniforms.uDitherLevels, config.DITHER_LEVELS);
					}
				}
				blit(target, false);
			}

			// Interaction
			function splatPointer(pointer: Pointer) {
				const dx = pointer.deltaX * config.SPLAT_FORCE;
				const dy = pointer.deltaY * config.SPLAT_FORCE;
				splat(pointer.texcoordX, pointer.texcoordY, dx, dy, pointer.color);
			}

			function clickSplat(pointer: Pointer) {
				// generateColor() is already intensity-scaled; the boost is capped so
				// the peak stays at CLICK_PEAK rather than compounding colorIntensity.
				// COPY, never scale in place: with `fluidColor` / `fluidColors` set,
				// generateColor() hands back the cached palette object itself, and
				// scaling that multiplied the palette again on every click — the
				// 10th click painted with a colour 10^10 times brighter — which is
				// what turned a few clicks into a giant disc and a few more into
				// NaN and nothing at all.
				const base = generateColor();
				const color = {
					r: base.r * derived.clickColorBoost,
					g: base.g * derived.clickColorBoost,
					b: base.b * derived.clickColorBoost,
				};
				const dx = 10 * (Math.random() - 0.5);
				const dy = 30 * (Math.random() - 0.5);
				// Saturating: a burst of clicks on one spot pools at this colour
				// rather than summing — a click has next to no velocity to carry
				// the dye away, so additive stacking used to turn into a white disc.
				splat(pointer.texcoordX, pointer.texcoordY, dx, dy, color, true);
			}

			/**
			 * Inject velocity and dye at a point. `saturate` is the click mode: the
			 * dye pass then caps each texel at the splat colour instead of adding
			 * to it (velocity is always additive — a click's push is negligible).
			 */
			function splat(
				x: number,
				y: number,
				dx: number,
				dy: number,
				color: ColorRGB,
				saturate = false
			) {
				splatProgram.bind();
				if (splatProgram.uniforms.uTarget) {
					gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
				}
				if (splatProgram.uniforms.aspectRatio) {
					gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / canvas.height);
				}
				if (splatProgram.uniforms.point) {
					gl.uniform2f(splatProgram.uniforms.point, x, y);
				}
				if (splatProgram.uniforms.color) {
					gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0);
				}
				if (splatProgram.uniforms.saturate) {
					gl.uniform1f(splatProgram.uniforms.saturate, 0);
				}
				if (splatProgram.uniforms.radius) {
					let radius = correctRadius(config.SPLAT_RADIUS / 100);
					if (containedRef.current) {
						radius = scaleRadiusForContainer(radius, canvas.clientHeight, window.innerHeight);
					}
					gl.uniform1f(splatProgram.uniforms.radius, radius);
				}
				blit(velocity.write);
				velocity.swap();

				if (splatProgram.uniforms.uTarget) {
					gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
				}
				if (splatProgram.uniforms.color) {
					gl.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b);
				}
				if (splatProgram.uniforms.saturate) {
					gl.uniform1f(splatProgram.uniforms.saturate, saturate ? 1 : 0);
				}
				blit(dye.write);
				dye.swap();
			}

			// Frame id of the `multipleSplats` arc chain, cancelled by `cleanup()`:
			// the chain re-schedules itself for up to ~15 frames and would keep
			// issuing GL work after the component is gone.
			let splatFrameId = 0;

			function multipleSplats(steps: number) {
				// Simulate a cursor sweep along a random arc — each step on its own frame
				// so the velocity field has time to evolve between injections.
				const angle = Math.random() * Math.PI * 2;
				const cx = 0.25 + Math.random() * 0.5;
				const cy = 0.25 + Math.random() * 0.5;
				const arcSpan = Math.PI * (0.8 + Math.random() * 0.8);
				let i = 0;

				function step() {
					if (i >= steps) return;
					const t = i / Math.max(1, steps - 1);
					const a = angle + t * arcSpan;
					const r = 0.15 + 0.05 * Math.sin(t * Math.PI);
					const x = cx + Math.cos(a) * r;
					const y = cy + Math.sin(a) * r;
					const color = generateColor();
					splat(
						x,
						y,
						-Math.sin(a) * config.SPLAT_FORCE * 0.5,
						Math.cos(a) * config.SPLAT_FORCE * 0.5,
						color
					);
					i++;
					if (i < steps) splatFrameId = requestAnimationFrame(step);
				}
				splatFrameId = requestAnimationFrame(step);
			}

			function correctRadius(radius: number) {
				const aspectRatio = canvas.width / canvas.height;
				if (aspectRatio > 1) radius *= aspectRatio;
				return radius;
			}

			function updatePointerDownData(pointer: Pointer, id: number, posX: number, posY: number) {
				pointer.id = id;
				pointer.down = true;
				pointer.moved = false;
				pointer.texcoordX = posX / canvas.width;
				pointer.texcoordY = 1 - posY / canvas.height;
				pointer.prevTexcoordX = pointer.texcoordX;
				pointer.prevTexcoordY = pointer.texcoordY;
				pointer.deltaX = 0;
				pointer.deltaY = 0;
				pointer.color = generateColor();
			}

			function updatePointerMoveData(
				pointer: Pointer,
				posX: number,
				posY: number,
				color: ColorRGB
			) {
				pointer.prevTexcoordX = pointer.texcoordX;
				pointer.prevTexcoordY = pointer.texcoordY;
				pointer.texcoordX = posX / canvas.width;
				pointer.texcoordY = 1 - posY / canvas.height;
				pointer.deltaX = correctDeltaX(pointer.texcoordX - pointer.prevTexcoordX);
				pointer.deltaY = correctDeltaY(pointer.texcoordY - pointer.prevTexcoordY);
				pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
				pointer.color = color;
			}

			function correctDeltaX(delta: number) {
				const aspectRatio = canvas.width / canvas.height;
				if (aspectRatio < 1) delta *= aspectRatio;
				return delta;
			}

			function correctDeltaY(delta: number) {
				const aspectRatio = canvas.width / canvas.height;
				if (aspectRatio > 1) delta /= aspectRatio;
				return delta;
			}

			// Programmatic drive surface (exposed through onReady).
			//
			// x,y in [0,1], top-left origin. `updatePointerMoveData` applies
			// `texcoordY = 1 - posY / height`, so feeding it a top-left pixel Y
			// yields the same path a real mouse event's clientY takes. This is the
			// only Y flip on the WebGL path.
			function autopilotMoveTo(x: number, y: number, color?: ColorRGB) {
				if (!autopilotPointer) return;
				const posX = x * canvas.width;
				const posY = y * canvas.height;
				if (penWasUp) {
					// First move of a new stroke: reposition only (mirrors
					// updatePointerDownData) so the jump from the previous stroke's
					// end never draws a connecting streak.
					penWasUp = false;
					autopilotPointer.down = true;
					autopilotPointer.moved = false;
					autopilotPointer.texcoordX = posX / canvas.width;
					autopilotPointer.texcoordY = 1 - posY / canvas.height;
					autopilotPointer.prevTexcoordX = autopilotPointer.texcoordX;
					autopilotPointer.prevTexcoordY = autopilotPointer.texcoordY;
					autopilotPointer.deltaX = 0;
					autopilotPointer.deltaY = 0;
					// A stroke with no explicit color takes a fresh generated one, as
					// a real pointer-down does: the prototype's black would inject
					// invisible dye.
					autopilotPointer.color = color ?? generateColor();
					return;
				}
				updatePointerMoveData(autopilotPointer, posX, posY, color ?? autopilotPointer.color);
			}
			function autopilotPenUp() {
				// `moved` is deliberately left alone: applyInputs consumes and clears
				// it on the next frame, so clearing it here would swallow the final
				// segment of a stroke finished synchronously before that frame.
				penWasUp = true;
				if (autopilotPointer) autopilotPointer.down = false;
			}
			// Top-left origin in, bottom-up texcoords out: flip y and negate dy.
			function autopilotBurst(x: number, y: number, dx: number, dy: number, color: ColorRGB) {
				splat(x, 1 - y, dx, -dy, color);
			}

			// Event Listeners
			function handleMouseDown(e: MouseEvent) {
				const pointer = pointers[0]!;
				const { x: posX, y: posY } = getCanvasPos(e.clientX, e.clientY);
				updatePointerDownData(pointer, -1, posX, posY);
				clickSplat(pointer);
			}

			// The release half of mousedown / touchstart. `down` used to latch true
			// for the life of the engine — nothing on this path reads it, but the
			// pointer is part of the handle's contract and should tell the truth.
			function handlePointerUp() {
				pointers[0]!.down = false;
			}

			function handleFirstMouseMove(e: MouseEvent) {
				const pointer = pointers[0]!;
				const { x: posX, y: posY } = getCanvasPos(e.clientX, e.clientY);
				const color = generateColor();
				updatePointerMoveData(pointer, posX, posY, color);
				document.body.removeEventListener("mousemove", handleFirstMouseMove);
			}

			function handleMouseMove(e: MouseEvent) {
				const pointer = pointers[0]!;
				const { x: posX, y: posY } = getCanvasPos(e.clientX, e.clientY);
				updatePointerMoveData(pointer, posX, posY, pointer.color);
			}

			function handleFirstTouchStart(e: TouchEvent) {
				const touches = e.targetTouches;
				const pointer = pointers[0]!;
				for (let i = 0; i < touches.length; i++) {
					const touch = touches[i]!;
					const { x: posX, y: posY } = getCanvasPos(touch.clientX, touch.clientY);
					updatePointerDownData(pointer, touch.identifier, posX, posY);
				}
				document.body.removeEventListener("touchstart", handleFirstTouchStart);
			}

			function handleTouchStart(e: TouchEvent) {
				const touches = e.targetTouches;
				const pointer = pointers[0]!;
				for (let i = 0; i < touches.length; i++) {
					const touch = touches[i]!;
					const { x: posX, y: posY } = getCanvasPos(touch.clientX, touch.clientY);
					updatePointerDownData(pointer, touch.identifier, posX, posY);
				}
			}

			function handleTouchMove(e: TouchEvent) {
				const touches = e.targetTouches;
				const pointer = pointers[0]!;
				for (let i = 0; i < touches.length; i++) {
					const touch = touches[i]!;
					const { x: posX, y: posY } = getCanvasPos(touch.clientX, touch.clientY);
					updatePointerMoveData(pointer, posX, posY, pointer.color);
				}
			}

			// Add event listeners
			if (interactive) {
				window.addEventListener("mousedown", handleMouseDown);
				window.addEventListener("mouseup", handlePointerUp);
				document.body.addEventListener("mousemove", handleFirstMouseMove);
				window.addEventListener("mousemove", handleMouseMove);
				document.body.addEventListener("touchstart", handleFirstTouchStart, { passive: true });
				window.addEventListener("touchstart", handleTouchStart, { passive: true });
				window.addEventListener("touchmove", handleTouchMove, { passive: true });
				window.addEventListener("touchend", handlePointerUp);
				window.addEventListener("touchcancel", handlePointerUp);
			}

			// Pause animation when scrolled out of view
			let observer: IntersectionObserver | null = null;
			if (pauseWhenHidden) {
				observer = new IntersectionObserver(
					([entry]) => {
						const wasVisible = isVisible;
						isVisible = entry!.isIntersecting;
						if (isVisible && !wasVisible) {
							lastUpdateTime = Date.now();
							animationFrameId = requestAnimationFrame(updateFrame);
						}
					},
					{ threshold: 0 }
				);
				observer.observe(canvas);
			}

			// Start animation
			updateFrame();
			if (splatOnMount) multipleSplats(Math.floor(Math.random() * 6) + 10);

			// Auto-splat timer
			let autoSplatTimer: ReturnType<typeof setInterval> | null = null;
			if (autoSplat) {
				autoSplatTimer = setInterval(() => {
					const color = generateColor();
					splat(
						Math.random(),
						Math.random(),
						(Math.random() - 0.5) * 200,
						(Math.random() - 0.5) * 200,
						color
					);
				}, autoSplatInterval);
			}

			// Cleanup
			function cleanup() {
				cancelAnimationFrame(animationFrameId);
				cancelAnimationFrame(splatFrameId);
				if (observer) observer.disconnect();
				if (autoSplatTimer) clearInterval(autoSplatTimer);
				if (interactive) {
					window.removeEventListener("mousedown", handleMouseDown);
					window.removeEventListener("mouseup", handlePointerUp);
					document.body.removeEventListener("mousemove", handleFirstMouseMove);
					window.removeEventListener("mousemove", handleMouseMove);
					document.body.removeEventListener("touchstart", handleFirstTouchStart);
					window.removeEventListener("touchstart", handleTouchStart);
					window.removeEventListener("touchmove", handleTouchMove);
					window.removeEventListener("touchend", handlePointerUp);
					window.removeEventListener("touchcancel", handlePointerUp);
				}
				if (contained) {
					window.removeEventListener("resize", updateCanvasRectCache);
					window.removeEventListener("scroll", updateCanvasRectCache);
				}
				for (const dispose of glDisposers) dispose();
				glDisposers.length = 0;
			}

			// Register before notifying: a throwing callback must not cost us the
			// cleanup registration (listeners, rAF loop and GL resources would
			// otherwise outlive the component).
			const dispose = registerInstance(cleanup);
			notifyReady({
				moveTo: autopilotMoveTo,
				penUp: autopilotPenUp,
				burst: autopilotBurst,
				renderLevel,
			});

			return dispose;
		}
	}, [reducedMotion]);

	return (
		<div
			className={cn(
				contained
					? "pointer-events-none absolute inset-0 h-full w-full"
					: "pointer-events-none fixed top-0 left-0 z-50 size-full",
				className
			)}
		>
			{/* Keyed on the preference: a stop leaves a blank canvas rather than
			    the last drawn frame, and a restart gets a fresh element. */}
			<canvas
				key={reducedMotion ? "static" : "live"}
				ref={canvasRef}
				className={contained ? "block h-full w-full" : "block h-screen w-screen"}
			/>
		</div>
	);
}

/**
 * @deprecated Use `FluidCursor` instead. `FluidCursorAdvanced` has been merged into `FluidCursor`.
 */
export const FluidCursorAdvanced = FluidCursor;

/**
 * @deprecated Use `FluidCursorProps` instead. `FluidCursorAdvanced` has been merged into `FluidCursor`.
 */
export interface FluidCursorAdvancedProps extends FluidCursorProps {}

export default FluidCursor
