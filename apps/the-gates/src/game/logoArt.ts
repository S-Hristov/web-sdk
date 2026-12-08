import { Container, Sprite } from 'pixi.js';
import type { GpuEngine } from './gpuRenderer';
import { loadAssetImage } from './imageAssets.ts';
import type { SceneBox } from './sceneLayout';
import { logoWordScale } from './logoIdle.ts';
/**
 * The game logo: Figma 11741:23455 "logo_v2", one flattened image (trimmed to its ink, no
 * rescale). Art space is the PNG's own pixels.
 */
export const LOGO_ART = {
	src: './assets/the-gates/logo/logo-v2.png',
	width: 1043,
	height: 607,
} as const;
/** Whole-logo breathing pulse, a share of the old per-word pulse (the words aren't separate). */
export const LOGO_PULSE_SHARE = 0.4;
/** One shared texture; only containers/sprites belong to this adapter. */
export async function createLogoArt(engine: GpuEngine) {
	const image = await loadAssetImage(LOGO_ART.src);
	const root = new Container(),
		mark = new Container();
	mark.label = 'mark';
	mark.addChild(new Sprite(engine.texture(image)));
	// Pulse from the centre; glints added to `root` stay put.
	mark.pivot.set(LOGO_ART.width / 2, LOGO_ART.height / 2);
	mark.position.set(LOGO_ART.width / 2, LOGO_ART.height / 2);
	root.addChild(mark);
	return root;
}
export function fitLogoArt(root: Container, box: SceneBox) {
	const scale = Math.min(box.width / LOGO_ART.width, box.height / LOGO_ART.height);
	root.scale.set(scale);
	root.position.set(
		box.x + (box.width - LOGO_ART.width * scale) / 2,
		box.y + (box.height - LOGO_ART.height * scale) / 2,
	);
}
export function pulseLogo(root: Container, age: number, reduced = false) {
	const scale = 1 + (logoWordScale(age, 'gates', reduced) - 1) * LOGO_PULSE_SHARE;
	root.getChildByLabel('mark')?.scale.set(scale);
}
