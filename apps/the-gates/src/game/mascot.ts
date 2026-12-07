/**
 * Sefi, the sphinx-cat mascot: seamless 30 fps loops with real alpha, sitting on the temple
 * floor right of the board in the desktop layout. One clip for the base game (6 s, the v3
 * cat with key, 2026-12-07), one
 * while a bonus runs (16 s: dance, flip jump, calm idle).
 *
 * It plays as a DOM <video> rather than a Pixi texture: the base canvas only redraws on
 * demand, and a looping texture would force a full scene render every video frame.
 */
export const MASCOT_ROOT = './assets/the-gates/mascot/';
export type MascotClip = 'base' | 'bonus';

/**
 * Both handoff clips use a 480x480 @2x frame; each video is that frame cropped to its own
 * all-frame motion bounds. Boxes are stage units in the desktop 1200x680 layout, right of the
 * board frame (ends ~x976) and above the HUD (~y580).
 * Base (v3 idle): the handoff's own placement, 1:1. Its 240x240 @1x frame sits at (960, 336)
 * with the feet at (1078, 555); crop 374x422 at (46,20) @2x is drawn 0.5 units per @2x px
 * (= 187x211) at (983, 346), the handoff's content bounds x983-1168 y346-555.
 * Bonus: crop 432x422 at (20,26) (the flip and sparkles reach much higher and wider), drawn
 * 0.507 units per @2x px (= 219x214, encoded as 346x338) with feet at (1089, 568): the most
 * that keeps the flip and sparkles between the board frame and the stage edge (1200), and
 * under the raised bonus TOTAL WIN card (ends y355).
 */
export const MASCOT_CLIPS = {
	base: {
		webm: 'sefi-v3.webm',
		mp4: 'sefi-v3.mp4',
		video: { width: 374, height: 422 },
		box: { left: 983, top: 346, width: 187, height: 211 },
	},
	bonus: {
		webm: 'sefi-bonus.webm',
		mp4: 'sefi-bonus.mp4',
		video: { width: 346, height: 338 },
		box: { left: 981, top: 362, width: 219, height: 214 },
	},
} as const;
/**
 * Phone portrait (360-wide stage): the base clip stands in the sky right of the logo
 * (logo ends ~x248, y114) with its feet (crop y418) on the board's top edge (y166), drawn
 * 0.2888 units per @2x px (= 108x122), the most that fits between the logo and the stage edge. In portrait bonuses the FREE SPINS / TOTAL WIN cards take that
 * strip, so there is no bonus Sefi there.
 */
export const MASCOT_PORTRAIT_BOX = { left: 252, top: 45, width: 108, height: 122 } as const;
export function mascotBox(clip: MascotClip, layoutWidth: number) {
	return layoutWidth === 360 && clip === 'base' ? MASCOT_PORTRAIT_BOX : MASCOT_CLIPS[clip].box;
}
export const MASCOT_FILES = [
	...Object.values(MASCOT_CLIPS).flatMap((clip) => [clip.webm, clip.mp4]),
	'provenance.json',
];

/**
 * Safari decodes alpha only from HEVC (hvc1); every other engine plays VP9 alpha WebM.
 * Chrome on macOS also claims hvc1 support but draws it on black, so `<source type>`
 * negotiation is not enough: pick by engine.
 */
export function mascotSource(userAgent: string, clip: MascotClip = 'base') {
	const safari =
		/Safari/.test(userAgent) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Firefox|Android/.test(userAgent);
	return `${MASCOT_ROOT}${safari ? MASCOT_CLIPS[clip].mp4 : MASCOT_CLIPS[clip].webm}`;
}

/** Counted from when the clip is due (Continue click, or the bonus scene taking over). */
export const MASCOT_ENTRY_DELAY_MS = 800;
export const MASCOT_ENTRY_MS = 760;

/** Which Sefi is on stage: only where the stage has room for it, after the splash. */
export function mascotClip(state: {
	layoutWidth: number;
	bonus: boolean;
	entered: boolean;
}): MascotClip | null {
	if (!state.entered) return null;
	if (state.layoutWidth === 1200) return state.bonus ? 'bonus' : 'base';
	if (state.layoutWidth === 360 && !state.bonus) return 'base';
	return null;
}
