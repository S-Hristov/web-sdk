/**
 * Board symbols since the 2026-12-07 restyle: each symbol is one complete Figma tile (art on its
 * own rounded card). The Spine rig still drives landing / portal-suction transforms and alpha;
 * the paying gesture (shine sweep, pulse, glow rim, spark) is drawn here. Static textures only:
 * nothing uploads per frame.
 */
import { Container, Sprite, Graphics, Texture, CanvasSource, Matrix } from 'pixi.js';
import type { SymbolName } from './contract';
import type { GpuPose } from './gpuRenderer';
import { loadAssetImage } from './imageAssets';
import { SYMBOL_TILES, SYMBOL_TILE_SIZE } from './art';
import { CLUSTER_SYMBOLS, clusterFrame, clusterGestureMs } from './symbolClusterMotion';

const { width: W, height: H } = SYMBOL_TILE_SIZE;
/** Card corner radius in tile units (Figma tiles: ~12px on a 220px card). */
export const TILE_RADIUS = 12;

function canvasOf(image: HTMLImageElement) {
	const c = document.createElement('canvas');
	c.width = image.naturalWidth;
	c.height = image.naturalHeight;
	c.getContext('2d')!.drawImage(image, 0, 0);
	return c;
}

export async function loadClusterSymbols() {
	const textures: Texture[] = [];
	const texture = (canvas: HTMLCanvasElement) => {
		const t = new Texture({
			source: new CanvasSource({ resource: canvas, autoGenerateMipmaps: true, scaleMode: 'linear' }),
		});
		textures.push(t);
		return t;
	};
	const tiles = new Map<SymbolName, Texture>();
	try {
		const images = await Promise.all(
			CLUSTER_SYMBOLS.map(async (name) => [name, await loadAssetImage(SYMBOL_TILES[name])] as const),
		);
		for (const [name, image] of images) tiles.set(name, texture(canvasOf(image)));
	} catch (error) {
		for (const t of textures) t.destroy(true);
		throw error;
	}
	// One soft diagonal light band, masked to the card while a symbol pays.
	const band = document.createElement('canvas');
	band.width = 64;
	band.height = 4;
	const b = band.getContext('2d')!,
		g = b.createLinearGradient(0, 0, 64, 0);
	g.addColorStop(0, '#fff0');
	g.addColorStop(0.5, '#fffbe0cc');
	g.addColorStop(1, '#fff0');
	b.fillStyle = g;
	b.fillRect(0, 0, 64, 4);
	const bandTexture = texture(band);

	function create(name: SymbolName) {
		const tile = tiles.get(name);
		if (!tile) return;
		const view = new Container(),
			art = new Container();
		view.eventMode = 'none';
		view.addChild(art);
		// Parent follows Spine's Y-up body; content is authored Y-down in tile units.
		art.scale.set(1, -1);
		const card = new Sprite(tile);
		card.anchor.set(0.5);
		card.width = W;
		card.height = H;
		card.eventMode = 'none';
		const shape = () =>
			new Graphics().roundRect(-W / 2, -H / 2, W, H, TILE_RADIUS).fill(0xffffff);
		const glow = new Graphics();
		art.addChild(glow, card);
		const light = new Container(),
			clip = shape();
		const shine = new Sprite(bandTexture);
		shine.anchor.set(0.5);
		shine.width = W * 0.42;
		shine.height = H * 1.9;
		shine.rotation = 0.42;
		shine.blendMode = 'screen';
		light.addChild(shine);
		light.mask = clip;
		art.addChild(light, clip);
		const spark = new Graphics()
			.moveTo(0, -14)
			.lineTo(3, -3)
			.lineTo(14, 0)
			.lineTo(3, 3)
			.lineTo(0, 14)
			.lineTo(-3, 3)
			.lineTo(-14, 0)
			.lineTo(-3, -3)
			.closePath()
			.fill(0xfff9ce);
		spark.position.set(W * 0.3, -H * 0.3);
		art.addChild(spark);
		let glowColor = -1;
		const transform = new Matrix();
		return {
			view,
			update(pose: GpuPose, age: number, reduced: boolean, color = 0xffde47) {
				const body = pose.actor.skeleton.findBone('body'),
					slot = pose.actor.skeleton.findSlot('body');
				if (!body || !slot) throw Error(`Missing symbol body: ${name}`);
				// Preserve landing / portal suction transforms and alpha from the original rig.
				transform.set(body.a, body.c, body.b, body.d, body.worldX, body.worldY);
				view.setFromMatrix(transform);
				view.alpha = slot.color.a * pose.actor.skeleton.color.a;
				slot.color.a = 0;
				const f = clusterFrame(age, reduced, clusterGestureMs(name));
				const pulse = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, f.p / 0.5)) * (f.p < 0.5 ? 1 : 0);
				art.scale.set(pulse, -pulse);
				shine.x = -W * 0.75 + (f.shineX + 110) / 520 * W * 1.5;
				light.alpha = f.active;
				spark.alpha = f.sparkle;
				if (glowColor !== color) {
					glowColor = color;
					glow
						.clear()
						.roundRect(-W / 2 - 5, -H / 2 - 5, W + 10, H + 10, TILE_RADIUS + 5)
						.stroke({ color, width: 8, alpha: 0.9 });
				}
				glow.alpha = f.active;
			},
			destroy() {
				view.destroy({ children: true });
			},
		};
	}
	return {
		create,
		destroy() {
			for (const t of textures) t.destroy(true);
		},
	};
}
export type ClusterSymbol = NonNullable<
	ReturnType<Awaited<ReturnType<typeof loadClusterSymbols>>['create']>
>;
