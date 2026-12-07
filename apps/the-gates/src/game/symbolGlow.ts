import type { Win, SymbolName } from './contract';
/** Accent colors from native symbol artwork; never changes pay eligibility. */
export const SYMBOL_GLOW: Record<SymbolName, number> = {
	GUARDIAN_MASK: 0xffcf24,
	SUN_MEDALLION: 0xffa323,
	SACRED_EYE: 0x14cfff,
	RUNE_CHALICE: 0xffe4a0,
	CRYSTAL_ORB: 0xff7c18,
	RED_GEM: 0xff233c,
	BLUE_GEM: 0x17cfff,
	GREEN_GEM: 0x58ff14,
	PURPLE_GEM: 0xb923ff,
	AMBER_GEM: 0xffc51a,
	KEY: 0xffd52c,
	WILD: 0xffde47,
};

/** Wild takes the winning group's accent; never changes its authoritative substitution. */
export function payingSymbolGlow(name: SymbolName, key: string, wins: readonly Win[] = []) {
	const matched =
		name === 'WILD'
			? wins.find((win) => win.positions.some((p) => `${p.reel}:${p.row}` === key))
			: undefined;
	return SYMBOL_GLOW[matched?.symbol ?? name];
}
