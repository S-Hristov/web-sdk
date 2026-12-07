import type { TransitionConfig } from 'svelte/transition';
import { runtime } from './playback.svelte';

/**
 * Shared open/close motion for every dialog: the backdrop fades, the panel pops up from
 * slightly below with a soft overshoot, and closing is a quick shrink-and-fade that never
 * blocks the next dialog (the leaving one stops taking pointer input at once).
 * Svelte drives these with the Web Animations API, so the stylesheet's reduced-motion
 * `animation: none` rules cannot reach them; both checks live here instead.
 */
export const DIALOG_IN_MS = 340;
export const DIALOG_OUT_MS = 150;
export const BACKDROP_IN_MS = 220;
export const STAGGER_MS = 45;

export function motionReduced() {
	return (
		runtime.reduced ||
		(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
	);
}

/** Overshoots ~4% then settles; reads as a pop without bouncing. */
export function popOut(t: number) {
	const s = 1.4;
	const u = t - 1;
	return u * u * ((s + 1) * u + s) + 1;
}
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t * t;

export function backdropIn(_node: Element): TransitionConfig {
	if (motionReduced()) return { duration: 0 };
	return { duration: BACKDROP_IN_MS, easing: easeOut, css: (t) => `opacity:${t}` };
}

export function backdropOut(_node: Element): TransitionConfig {
	if (motionReduced()) return { duration: 0 };
	return {
		duration: DIALOG_OUT_MS,
		easing: easeIn,
		css: (t) => `opacity:${t};pointer-events:none`,
	};
}

export function panelIn(_node: Element, { delay = 40, rise = 18 } = {}): TransitionConfig {
	if (motionReduced()) return { duration: 0 };
	return {
		delay,
		duration: DIALOG_IN_MS,
		easing: popOut,
		css: (t, u) =>
			`opacity:${Math.min(1, t * 2.5)};transform:translateY(${u * rise}px) scale(${0.9 + 0.1 * t})`,
	};
}

export function panelOut(_node: Element): TransitionConfig {
	if (motionReduced()) return { duration: 0 };
	return {
		duration: DIALOG_OUT_MS,
		easing: easeIn,
		css: (t) => `opacity:${t};transform:scale(${0.96 + 0.04 * t});pointer-events:none`,
	};
}

/** Cards inside a dialog arrive one after another, after the panel has started to pop. */
export function cardIn(_node: Element, { index = 0 } = {}): TransitionConfig {
	if (motionReduced()) return { duration: 0 };
	return {
		delay: 90 + index * STAGGER_MS,
		duration: 380,
		easing: popOut,
		css: (t, u) =>
			`opacity:${Math.min(1, t * 2)};transform:translateY(${u * 26}px) scale(${0.94 + 0.06 * t})`,
	};
}
