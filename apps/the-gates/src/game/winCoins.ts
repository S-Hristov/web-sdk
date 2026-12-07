/** Bounded cosmetic fountain. No influence on prizes or win-tier timing. */
export function winCoinFountain(tier: number) {
	const index = Math.max(0, Math.min(4, Math.trunc(tier)));
	return {
		max: [90, 120, 160, 210, 260][index],
		frequency: [0.045, 0.032, 0.024, 0.018, 0.014][index],
		burst: 12 + index * 4,
	};
}
/** Title center in the existing native win-art viewBox, not the amount/banner below. */
export const WIN_COIN_ORIGIN_Y = 0.45833;
/** Every tier's horn-left PNG shares one 3:2 composition with the bell on the LEFT:
 * opening centre and mouthpiece as fractions of the image (measured on sweet…legendary). */
export const HORN_BELL = { u: 0.26, v: 0.47 } as const;
export const HORN_MOUTH = { u: 0.84, v: 0.66 } as const;
export type HornBell = { x: number; y: number; dx: number; dy: number; radius: number };
/** Written by GpuWinArt each frame in canvas pixels; WinCoins fires from it.
 * Empty list = no trumpets on stage (bonus summary) → the centre fountain is used. */
export const hornBells: { list: HornBell[]; blast: number; cycle: number } = {
	list: [],
	blast: 0,
	cycle: -1,
};
/** Trumpet blasts start once the horns have slid in, then repeat. */
export const WIN_BLAST_START = 850;
export const WIN_BLAST_MS = 1150;
/** 0…1 envelope (fast attack, eased release) and which blast it belongs to. */
export function winTrumpetBlast(age: number, reduced = false) {
	if (reduced || age < WIN_BLAST_START) return { value: 0, cycle: -1 };
	const t = age - WIN_BLAST_START,
		cycle = Math.floor(t / WIN_BLAST_MS),
		p = (t % WIN_BLAST_MS) / WIN_BLAST_MS,
		value = p < 0.07 ? Math.sin((p / 0.07) * (Math.PI / 2)) : (1 - Math.min(1, (p - 0.07) / 0.45)) ** 3;
	return { value, cycle };
}
