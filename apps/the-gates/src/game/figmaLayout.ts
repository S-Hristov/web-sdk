import { PORTRAIT_LAYOUT } from './panelLayout.ts';

/** Native frame opening, measured without editing the source PNG (1494 × 1052). */
/**
 * Reel window inside the board frame art (restyle 2026-12-07, Figma 11696:20344): the frame is
 * 777x574 at (209, 9); its navy reel bed is 695x475 at (252, 56.5).
 */
export const BOARD_WINDOW = {
	left: 43 / 777,
	top: 47.5 / 574,
	width: 695 / 777,
	height: 475 / 574,
};
/** The 6x5 symbol grid inside that window: 110x89 cards on a 112.6 x 91.2 pitch. */
export const BOARD_CELLS = {
	left: (264.3 - 209) / 777,
	top: (63.9 - 9) / 574,
	width: (937.3 - 264.3) / 777,
	height: (517.7 - 63.9) / 574,
	gapX: 2.6 / 777,
	gapY: 2.2 / 574,
};

/** Desktop source + requested portrait / right-sidebar landscape adaptations. */
export function fitFigmaLayout(
	viewportWidth: number,
	viewportHeight: number,
	mobileDevice = false,
) {
	const portrait = viewportWidth / Math.max(1, viewportHeight) < 1;
	const compact = mobileDevice && !portrait;
	const width = portrait ? 360 : compact ? 800 : 1200;
	const height = portrait ? PORTRAIT_LAYOUT.height : compact ? 360 : 680;
	const scale = Math.max(0, Math.min(viewportWidth / width, (viewportHeight - 14) / height));
	const introHeight = portrait ? 740 : compact ? 340 : height;
	const introScale = Math.max(0, Math.min(scale, (viewportHeight - 14) / introHeight));
	return { portrait, compact, width, height, scale, introScale };
}
