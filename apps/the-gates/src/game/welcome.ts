/** Entry presentation only; never owns wallet, wagers, or outcomes. */
export const WELCOME_ROTATION_MS = 3000;
export const WELCOME_CARDS = [
	{ value: 'CASCADING WINS', text: 'INTRO CASCADING COPY' },
	{ value: 'INTRO MAX WIN TITLE', text: 'INTRO MAX WIN COPY' },
	{ value: 'THREE BONUS MODES', text: 'INTRO BONUS MODES COPY' },
] as const;

/**
 * Splash v2 (Figma 11803:23629, 2026-12-07) on its 1200x670 stage: three temple gates carry an
 * illustration, a gold title and the copy; the logo sits above, the continue plate below and
 * Sefi in the bottom-right corner. Boxes are the Figma nodes' own.
 */
export const SPLASH_ROOT = './assets/the-gates/splash-v2/';
export const SPLASH_GATES = [
	{
		gate: 'gate-left',
		box: { x: 31, y: 174, width: 365, height: 405 },
		illus: { src: 'illus-cascade', x: 128, y: 245, width: 172, height: 130 },
		textX: 210,
	},
	{
		gate: 'gate-center',
		box: { x: 354, y: 159, width: 388, height: 430 },
		illus: { src: 'illus-maxwin', x: 405, y: 164, width: 281, height: 277 },
		textX: 545,
		figure: { text: '25,000×', y: 276 },
	},
	{
		gate: 'gate-right',
		box: { x: 701, y: 174, width: 365, height: 405 },
		illus: { src: 'illus-bonus', x: 794, y: 244, width: 175, height: 129 },
		textX: 880,
	},
] as const;
/** Every splash v2 file, for the loading warm-up and the package list. */
export const SPLASH_FILES = [
	'bg',
	'continue-plate',
	...SPLASH_GATES.flatMap((g) => [g.gate, g.illus.src]),
].map((name) => `${SPLASH_ROOT}${name}.webp`);
export const SPLASH_TITLE = { y: 392, size: 25, width: 270 } as const;
export const SPLASH_COPY = { y: 432, size: 15, width: 220 } as const;
export const SPLASH_LOGO = { x: 417, y: 6, width: 256, height: 192 } as const;
export const SPLASH_PLATE = { x: 401, y: 578, width: 288, height: 70, textY: 595, size: 19 } as const;
/**
 * Sefi's corner on the splash (Figma "mascot" node box). The live base-game video plays here and
 * flies to its in-game box when the player continues (user, 2026-12-07).
 */
export const SPLASH_MASCOT = { x: 980, y: 425, width: 220, height: 220 } as const;
/** Portrait shows one gate at a time, this wide, under the logo. */
export const SPLASH_PORTRAIT_GATE = { x: 30, y: 172, width: 300 } as const;

export function welcomeSlide(index: number, direction: number) {
	const count = WELCOME_CARDS.length;
	return (((index + direction) % count) + count) % count;
}

export function welcomeSwipe(dx: number, dy: number) {
	return Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 1 : -1) : 0;
}

export function fitWelcome(width: number, height: number) {
	const portrait = width < height;
	const compact = !portrait && height < 540;
	// Landscape (wide or compact) shows the whole Figma stage; portrait its own 360x600 column.
	const frameWidth = portrait ? 360 : 1200;
	const frameHeight = portrait ? 600 : 670;
	return {
		portrait,
		compact,
		width: frameWidth,
		height: frameHeight,
		scale: Math.max(0.01, Math.min(width / frameWidth, height / frameHeight, 1.6)),
	};
}

export function startWelcomeRotation(
	advance: () => void,
	clock: Pick<typeof globalThis, 'setInterval' | 'clearInterval'> = globalThis,
) {
	const timer = clock.setInterval(advance, WELCOME_ROTATION_MS);
	return () => clock.clearInterval(timer);
}
