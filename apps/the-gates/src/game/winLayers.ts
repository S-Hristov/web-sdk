/**
 * Win screens v6 (Figma "Win screens · v6", win_<tier>_layers 11798:23628…23697): every tier is a
 * stack of separate layers on a 1200x670 canvas, exported @2x. Boxes are the Figma frames, in
 * draw order (first = bottom). The amount plate is one shared image; the live amount is drawn
 * on it in code.
 */
import type { SymbolName } from './contract';

export const WIN_STAGE = { width: 1200, height: 670 } as const;
export const WIN_LAYER_ROOT = './assets/the-gates/wins-v6/';
export const WIN_AMOUNT_PLATE = `${WIN_LAYER_ROOT}amount-plate.webp`;
export type WinArtKey = 'sweet' | 'wild' | 'epic' | 'mythic' | 'legendary' | 'max';
export type WinLayerName =
	| 'glow'
	| 'stars'
	| 'prism-ring'
	| 'rays'
	| 'bead-ring'
	| 'wing-left'
	| 'wing-right'
	| 'wing-small-left'
	| 'wing-small-right'
	| 'crest'
	| 'banner'
	| 'gem-left'
	| 'gem-right'
	| 'text-tier'
	| 'text-win'
	| 'amount-plate'
	| 'flare'
	| 'bloom'
	| 'sparkles';
export type WinLayer = { name: WinLayerName; x: number; y: number; width: number; height: number };
type Box = [WinLayerName, number, number, number, number];
const layers = (boxes: Box[]): WinLayer[] =>
	boxes.map(([name, x, y, width, height]) => ({ name, x, y, width, height }));

export const WIN_LAYERS: Record<WinArtKey, WinLayer[]> = {
	sweet: layers([
		['glow', 0, 0, 1200, 670],
		['rays', 50, 0, 1101, 670],
		['crest', 536, 35, 129, 144],
		['banner', 282, 255, 637, 136],
		['gem-left', 271, 286, 58, 58],
		['gem-right', 872, 286, 58, 58],
		['text-tier', 387, 181, 437, 125],
		['text-win', 442, 263, 314, 150],
		['amount-plate', 430, 405, 341, 86],
		['bloom', 272, 25, 644, 400],
		['sparkles', 243, 61, 747, 376],
	]),
	wild: layers([
		['glow', 0, 0, 1200, 670],
		['rays', 0, 0, 1200, 670],
		['crest', 490, 51, 220, 94],
		['banner', 220, 258, 761, 157],
		['gem-left', 203, 294, 69, 69],
		['gem-right', 928, 294, 69, 69],
		['text-tier', 381, 157, 440, 164],
		['text-win', 411, 266, 374, 177],
		['amount-plate', 430, 438, 341, 86],
		['bloom', 207, 46, 778, 412],
		['sparkles', 197, 58, 799, 383],
	]),
	epic: layers([
		['glow', 0, 0, 1200, 670],
		['rays', 0, 0, 1200, 670],
		['wing-left', 162, 130, 241, 209],
		['wing-right', 798, 130, 241, 209],
		['crest', 514, 64, 162, 130],
		['banner', 254, 256, 693, 146],
		['gem-left', 240, 289, 63, 64],
		['gem-right', 897, 289, 63, 64],
		['text-tier', 424, 166, 361, 149],
		['text-win', 428, 264, 342, 162],
		['amount-plate', 430, 420, 341, 86],
		['bloom', 172, 59, 852, 381],
		['sparkles', 234, 60, 759, 379],
	]),
	mythic: layers([
		['glow', 0, 0, 1200, 670],
		['stars', 100, 13, 1100, 631],
		['rays', 0, 0, 1200, 670],
		['wing-left', 128, 128, 245, 213],
		['wing-right', 827, 128, 245, 213],
		['crest', 548, 74, 104, 105],
		['banner', 211, 256, 778, 148],
		['gem-left', 198, 291, 63, 63],
		['gem-right', 939, 291, 64, 63],
		['text-tier', 344, 173, 521, 138],
		['text-win', 425, 265, 347, 164],
		['amount-plate', 430, 423, 341, 86],
		['bloom', 138, 67, 920, 376],
		['sparkles', 195, 59, 798, 380],
	]),
	legendary: layers([
		['glow', 0, 0, 1200, 670],
		['rays', 0, 0, 1200, 670],
		['bead-ring', 133, 39, 935, 525],
		['wing-left', 50, 109, 278, 241],
		['wing-right', 873, 109, 278, 241],
		['crest', 525, 94, 150, 119],
		['banner', 145, 257, 910, 151],
		['gem-left', 130, 292, 66, 66],
		['gem-right', 1004, 292, 66, 66],
		['text-tier', 261, 186, 689, 117],
		['text-win', 419, 265, 359, 170],
		['amount-plate', 430, 429, 341, 86],
		['flare', 0, 323, 1200, 41],
		['bloom', 60, 39, 1076, 515],
		['sparkles', 129, 59, 932, 492],
	]),
	max: layers([
		['glow', 0, 0, 1200, 670],
		['prism-ring', 13, 0, 1175, 635],
		['rays', 0, 0, 1200, 670],
		['bead-ring', 95, 21, 1010, 566],
		['wing-left', 77, 98, 300, 260],
		['wing-right', 824, 98, 300, 260],
		['wing-small-left', 228, 241, 184, 160],
		['wing-small-right', 788, 241, 184, 160],
		['crest', 517, 34, 166, 132],
		['banner', 209, 258, 783, 161],
		['gem-left', 192, 296, 70, 70],
		['gem-right', 939, 296, 70, 70],
		['text-tier', 418, 154, 378, 169],
		['text-win', 404, 266, 387, 183],
		['amount-plate', 430, 444, 341, 86],
		['flare', 0, 329, 1200, 44],
		['bloom', 87, 19, 1021, 559],
		['sparkles', 191, 34, 812, 408],
	]),
};
export const winLayerSrc = (art: WinArtKey, name: WinLayerName) =>
	name === 'amount-plate' ? WIN_AMOUNT_PLATE : `${WIN_LAYER_ROOT}${art}/${name}.webp`;
/** Literal file list for the packager and warm-up. */
export const WIN_LAYER_FILES = [
	...new Set(
		(Object.keys(WIN_LAYERS) as WinArtKey[]).flatMap((art) =>
			WIN_LAYERS[art].map((layer) => winLayerSrc(art, layer.name)),
		),
	),
];

/**
 * Each tier's signature symbols (card-less cut-outs) flanking the amount plate, rising in value
 * with the tier: gems, the Wild, the Eye and Sun, the Orb and Chalice, the Scarab and Key.
 */
export const WIN_SYMBOLS: Record<WinArtKey, readonly [SymbolName, SymbolName]> = {
	sweet: ['RED_GEM', 'BLUE_GEM'],
	wild: ['WILD', 'WILD'],
	epic: ['SACRED_EYE', 'SUN_MEDALLION'],
	mythic: ['CRYSTAL_ORB', 'RUNE_CHALICE'],
	legendary: ['GUARDIAN_MASK', 'KEY'],
	max: ['WILD', 'GUARDIAN_MASK'],
};
/** Symbol centres and size in stage units: either side of the amount plate, clear of the wings. */
export const WIN_SYMBOL_SLOTS = [
	{ x: 330, y: 482 },
	{ x: 870, y: 482 },
] as const;
export const WIN_SYMBOL_SIZE = 150;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (p: number) => 1 - (1 - p) ** 3;
/** Overshoots ~10% then settles: entrances that land with weight. */
const easeBack = (p: number) => {
	const c = 1.70158;
	return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2;
};
const phase = (age: number, delay: number, duration: number) => clamp((age - delay) / duration);

/** Entrance timings (ms from the screen opening). */
export const WIN_ENTRY = {
	glow: [0, 320],
	rays: [80, 600],
	banner: [120, 460],
	tier: [200, 620],
	win: [360, 620],
	wings: [420, 700],
	crest: [520, 520],
	gems: [640, 420],
	plate: [700, 380],
	symbols: [820, 620],
	flare: [760, 520],
} as const;

export type LayerFrame = {
	x: number;
	y: number;
	scaleX: number;
	scaleY: number;
	rotation: number;
	alpha: number;
};
const rest: LayerFrame = { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, alpha: 1 };

/**
 * One layer's offset from its Figma pose at `age` ms: the entrance, then a gentle idle loop.
 * Offsets are in stage units; rotation in radians about the layer's pivot (see `winLayerPivot`).
 * Reduced motion: the Figma pose, fading in.
 */
export function winLayerFrame(name: WinLayerName, age: number, reduced = false): LayerFrame {
	if (reduced) return { ...rest, alpha: clamp(age / 160) };
	const t = age / 1000;
	const at = (key: keyof typeof WIN_ENTRY) => phase(age, WIN_ENTRY[key][0], WIN_ENTRY[key][1]);
	switch (name) {
		case 'glow': {
			const p = easeOut(at('glow'));
			return { ...rest, alpha: p * (0.88 + 0.12 * Math.sin(t * 2.1)), scaleX: 1 + 0.03 * Math.sin(t * 1.3), scaleY: 1 + 0.03 * Math.sin(t * 1.3) };
		}
		case 'bloom': {
			// The bloom is the titles' own glow: it lights up only once WIN has landed.
			const p = easeOut(phase(age, WIN_ENTRY.win[0] + WIN_ENTRY.win[1] * 0.6, 400));
			const breathe = 1 + 0.05 * Math.sin(t * 2.6);
			return { ...rest, alpha: p * (0.72 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.6))), scaleX: breathe, scaleY: breathe };
		}
		case 'rays': {
			const p = easeOut(at('rays'));
			return { ...rest, alpha: p * (0.85 + 0.15 * Math.sin(t * 1.7)), rotation: t * 0.12, scaleX: 0.6 + 0.4 * p, scaleY: 0.6 + 0.4 * p };
		}
		case 'stars':
			return { ...rest, alpha: easeOut(at('rays')) * (0.7 + 0.3 * Math.sin(t * 3.1)), x: 6 * Math.sin(t * 0.5), y: 4 * Math.sin(t * 0.7) };
		case 'prism-ring':
		case 'bead-ring': {
			const p = easeBack(at('rays'));
			const s = (0.7 + 0.3 * p) * (1 + 0.012 * Math.sin(t * 1.9));
			return { ...rest, alpha: clamp(at('rays') * 2) * (0.8 + 0.2 * Math.sin(t * 2.4)), scaleX: s, scaleY: s };
		}
		case 'sparkles': {
			const p = easeOut(at('crest'));
			const s = 1 + 0.04 * Math.sin(t * 3.7);
			return { ...rest, alpha: p * (0.45 + 0.55 * Math.abs(Math.sin(t * 2.3))), scaleX: s, scaleY: s, rotation: 0.02 * Math.sin(t * 0.9) };
		}
		case 'banner': {
			const p = at('banner');
			return { ...rest, alpha: clamp(p * 3), scaleX: 0.15 + 0.85 * easeBack(p), scaleY: 0.85 + 0.15 * easeOut(p) };
		}
		case 'text-tier': {
			// Drops in from above the stage, lands with a squash, then floats.
			const p = at('tier');
			return { ...rest, alpha: clamp(p * 4), y: -560 * (1 - easeBack(p)) + 3 * Math.sin(t * 2.2) * p, scaleX: 1 + 0.02 * Math.sin(t * 2.2) * p, scaleY: 1 + 0.02 * Math.sin(t * 2.2) * p };
		}
		case 'text-win': {
			// Rises from below the stage.
			const p = at('win');
			const pulse = 1 + 0.035 * Math.max(0, Math.sin(t * 3.2)) * p;
			return { ...rest, alpha: clamp(p * 4), y: 620 * (1 - easeBack(p)), scaleX: pulse, scaleY: pulse };
		}
		case 'wing-left':
		case 'wing-right':
		case 'wing-small-left':
		case 'wing-small-right': {
			// Unfold from folded against the banner, then flap slowly (small wings counter-beat).
			const side = name.endsWith('left') ? -1 : 1,
				small = name.startsWith('wing-small');
			const p = phase(age, WIN_ENTRY.wings[0] + (small ? 120 : 0), WIN_ENTRY.wings[1]);
			const flap = (small ? -1 : 1) * 0.07 * Math.sin(t * 3 + (small ? 0.8 : 0)) * clamp(p * 2);
			const s = 0.35 + 0.65 * easeBack(p);
			return { ...rest, alpha: clamp(p * 3), rotation: side * (-0.9 * (1 - easeBack(p)) + flap), scaleX: s, scaleY: s };
		}
		case 'crest': {
			const p = at('crest');
			const s = 0.2 + 0.8 * easeBack(p);
			return { ...rest, alpha: clamp(p * 3), y: -40 * (1 - easeOut(p)) + 4 * Math.sin(t * 2) * p, scaleX: s, scaleY: s, rotation: 0.04 * Math.sin(t * 1.6) * p };
		}
		case 'gem-left':
		case 'gem-right': {
			const p = at('gems');
			const s = easeBack(p) * (1 + 0.08 * Math.max(0, Math.sin(t * 4 + (name === 'gem-left' ? 0 : Math.PI))));
			return { ...rest, alpha: clamp(p * 3), scaleX: s, scaleY: s, rotation: (1 - easeOut(p)) * Math.PI * (name === 'gem-left' ? -1 : 1) };
		}
		case 'amount-plate': {
			const p = at('plate');
			const s = 0.6 + 0.4 * easeBack(p);
			return { ...rest, alpha: clamp(p * 2.5), scaleX: s, scaleY: s };
		}
		case 'flare': {
			const p = at('flare');
			return { ...rest, alpha: easeOut(p) * (0.7 + 0.3 * Math.sin(t * 5)), scaleX: easeOut(p) };
		}
	}
}

/**
 * Pivot inside each layer box (0-1) for scale/rotation: wings hinge at the banner end, the
 * banner unrolls from its centre, everything else from its own centre.
 */
export function winLayerPivot(name: WinLayerName) {
	if (name === 'wing-left' || name === 'wing-small-left') return { x: 0.92, y: 0.8 };
	if (name === 'wing-right' || name === 'wing-small-right') return { x: 0.08, y: 0.8 };
	return { x: 0.5, y: 0.5 };
}

/** A signature symbol: spins in from nothing, then bobs and sways. */
export function winSymbolFrame(index: number, age: number, reduced = false): LayerFrame {
	if (reduced) return { ...rest, alpha: clamp(age / 160) };
	const p = phase(age, WIN_ENTRY.symbols[0] + index * 140, WIN_ENTRY.symbols[1]);
	const t = age / 1000 + index * 0.9;
	const s = easeBack(p);
	return {
		x: 0,
		y: -10 * Math.sin(t * 2.4) * p,
		scaleX: s,
		scaleY: s,
		rotation: (1 - easeOut(p)) * Math.PI * 2 * (index ? 1 : -1) + 0.08 * Math.sin(t * 1.8) * p,
		alpha: clamp(p * 3),
	};
}

/** Contain the stage in the viewport (portrait keeps the central 940 units, wings may crop). */
export function winStageFit(width: number, height: number) {
	const visible = width < height ? 940 : WIN_STAGE.width;
	const scale = Math.min(width / visible, height / WIN_STAGE.height);
	return {
		scale,
		x: width / 2 - (WIN_STAGE.width / 2) * scale,
		y: height / 2 - (WIN_STAGE.height / 2) * scale,
	};
}
