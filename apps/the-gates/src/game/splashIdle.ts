/**
 * Small idle life for the splash once its entrance has landed: the side symbols float,
 * the feature cards breathe a few pixels, "press to continue" pulses and the logo's four
 * gems take turns to glint. Pure functions of time so the scene stays clock-free.
 */
export const SPLASH_IDLE_FADE_MS = 500;
const TAU = Math.PI * 2;

/** 0 before the intro has landed, easing to 1 so nothing jumps when idle motion starts. */
export function splashIdleWeight(sinceIntroDone: number, reduced = false) {
	if (reduced || sinceIntroDone <= 0) return 0;
	const p = Math.min(1, sinceIntroDone / SPLASH_IDLE_FADE_MS);
	return p * p * (3 - 2 * p);
}

/** Side symbols drift up and down and rock a little, each on its own phase. */
export function ornamentFloat(time: number, index: number) {
	const phase = (time / 2800) * TAU + index * 1.3;
	return { dy: Math.sin(phase) * 6, rotation: Math.sin(phase * 0.5 + index) * 0.06 };
}

/** Cards rise in turn by a couple of pixels, like a slow wave across the row. */
export function cardBreath(time: number, index: number) {
	return Math.sin((time / 3600) * TAU - index * 0.9) * 3;
}

/** "Press to continue" swells gently so the call to action keeps drawing the eye. */
export function captionPulse(time: number) {
	const wave = (Math.sin((time / 1600) * TAU) + 1) / 2;
	return { scale: 1 + wave * 0.05, alpha: 0.82 + wave * 0.18 };
}

/** Gem centres in logo-art space (767x418), read off badge.png. */
export const LOGO_GEMS = [
	{ x: 386, y: 57 },
	{ x: 699, y: 233 },
	{ x: 384, y: 358 },
	{ x: 64, y: 235 },
] as const;
const GLINT_PERIOD_MS = 3200;
const GLINT_MS = 700;

/** One gem glints at a time, travelling round the badge clockwise. */
export function gemGlints(time: number) {
	const step = GLINT_PERIOD_MS / LOGO_GEMS.length;
	return LOGO_GEMS.map((gem, index) => {
		const local = (((time - index * step) % GLINT_PERIOD_MS) + GLINT_PERIOD_MS) % GLINT_PERIOD_MS;
		const p = local < GLINT_MS ? local / GLINT_MS : 1;
		return {
			// Sparkle sits on the gem's upper-left facet highlight.
			x: gem.x - 13,
			y: gem.y - 15,
			size: p < 1 ? Math.sin(p * Math.PI) : 0,
			rotation: p * Math.PI * 0.5,
		};
	});
}

/** Flat point list for a four-point star of radius r. */
export function starPoints(x: number, y: number, r: number, rotation: number) {
	const points: number[] = [];
	for (let i = 0; i < 8; i++) {
		const radius = i % 2 ? r * 0.22 : r,
			angle = rotation + (i * Math.PI) / 4;
		points.push(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
	}
	return points;
}
