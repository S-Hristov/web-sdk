/** Native Figma art. Runtime values remain supplied by the verified event stream. */
import type { SymbolName } from './contract';
export const ART_ROOT = './assets/the-gates/art/';
export const UI_ART_ROOT = './assets/the-gates/ui/';
export const MOTION_ROOT = `${ART_ROOT}animations/`;
export type ArtTier = 'normal' | 'super' | 'hidden';
export const artTier = (tier: string | null | undefined): ArtTier =>
	tier === 'super' || tier === 'hidden' ? tier : 'normal';
export const PORTRAIT_ART_ROOT = './assets/the-gates/portrait/';

export const BASE_GATE_ROOT = './assets/the-gates/gates-base/';

/** Base/Chance/Feature share blue-gold portals; bonus tiers retain their own palettes. */
export const portalTier = (tier: string | null | undefined): 'base' | ArtTier =>
	tier == null ? 'base' : artTier(tier);

/**
 * 2026-12-07 restyle (Figma XnhcL9KfnIfkShPq3yF1EK: symbols v4 11696:20401, Key v2 11749:23541,
 * Wild v2 11751:23541, base game v2 11696:20344). Each symbol is a complete 220x180 tile: art on
 * its own rounded card, so the board draws no cell pad under it. Literal paths for the packager.
 */
export const SYMBOL_TILES: Record<SymbolName, string> = {
	AMBER_GEM: './assets/the-gates/restyle/symbols/amber.png',
	GREEN_GEM: './assets/the-gates/restyle/symbols/emerald.png',
	PURPLE_GEM: './assets/the-gates/restyle/symbols/amethyst.png',
	RED_GEM: './assets/the-gates/restyle/symbols/ruby.png',
	BLUE_GEM: './assets/the-gates/restyle/symbols/lapis.png',
	SACRED_EYE: './assets/the-gates/restyle/symbols/eye.png',
	RUNE_CHALICE: './assets/the-gates/restyle/symbols/ankh.png',
	SUN_MEDALLION: './assets/the-gates/restyle/symbols/sun.png',
	GUARDIAN_MASK: './assets/the-gates/restyle/symbols/scarab.png',
	CRYSTAL_ORB: './assets/the-gates/restyle/symbols/fireorb.png',
	KEY: './assets/the-gates/restyle/symbols/key.png',
	WILD: './assets/the-gates/restyle/symbols/wild.png',
};
/**
 * The same art without its card (cut from the tiles by tools/restyle/cut-symbol-icons.py), for
 * DOM menus: the paytable and the buy confirmations. The board keeps the full tiles.
 */
export const SYMBOL_ICONS: Record<SymbolName, string> = {
	AMBER_GEM: './assets/the-gates/restyle/icons/amber.png',
	GREEN_GEM: './assets/the-gates/restyle/icons/emerald.png',
	PURPLE_GEM: './assets/the-gates/restyle/icons/amethyst.png',
	RED_GEM: './assets/the-gates/restyle/icons/ruby.png',
	BLUE_GEM: './assets/the-gates/restyle/icons/lapis.png',
	SACRED_EYE: './assets/the-gates/restyle/icons/eye.png',
	RUNE_CHALICE: './assets/the-gates/restyle/icons/ankh.png',
	SUN_MEDALLION: './assets/the-gates/restyle/icons/sun.png',
	GUARDIAN_MASK: './assets/the-gates/restyle/icons/scarab.png',
	CRYSTAL_ORB: './assets/the-gates/restyle/icons/fireorb.png',
	KEY: './assets/the-gates/restyle/icons/key.png',
	WILD: './assets/the-gates/restyle/icons/wild.png',
};
/** Tile card size in design units; every symbol file is this aspect (1x or 2x). */
export const SYMBOL_TILE_SIZE = { width: 220, height: 180 } as const;
export const BASE_BACKGROUND = './assets/the-gates/restyle/base-background.jpg';
export const BOARD_FRAME = './assets/the-gates/restyle/board-frame.png';
export const STAT_PANEL = './assets/the-gates/restyle/stat-panel.png';
export const PIP_ON = './assets/the-gates/restyle/pip-on.png';
export const PIP_OFF = './assets/the-gates/restyle/pip-off.png';

// The Press Play bar's glyphs, shared with Blob Split / Forest Gang. Literal paths: the asset
// packager (tools/package-assets.mjs) keeps only files it can read straight out of the source.
export const BAR = {
	menu: './assets/the-gates/bar/menu.svg',
	spin: './assets/the-gates/bar/spin.svg',
	auto: './assets/the-gates/bar/auto.svg',
	arrow: './assets/the-gates/bar/arrow.svg',
	bonusMark: './assets/the-gates/bar/bonus-mark.svg',
	turboOff: './assets/the-gates/bar/turbo-off.svg',
	turbo: './assets/the-gates/bar/turbo.svg',
	turboSuper: './assets/the-gates/bar/turbo-super.svg',
	minus: './assets/the-gates/bar/minus.svg',
	plus: './assets/the-gates/bar/plus.svg',
} as const;
