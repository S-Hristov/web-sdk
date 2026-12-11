/**
 * Board symbols since the 2026-12-07 restyle: the designer's card-less symbol (`view`, driven by
 * the Spine rig: landing, portal suction, alpha) and its card (`card`, a separate layer the
 * board pins to the cell so it never falls, tilts or vanishes with the symbol). The paying
 * gesture: the card gets the coloured glow rim and the shine sweep; the symbol pulses and
 * sparkles. Static textures only: nothing uploads per frame.
 */
import { Container, Sprite, Graphics, Texture, CanvasSource, Matrix, Text } from 'pixi.js';
import type { SymbolName } from './contract';
import type { GpuPose } from './gpuRenderer';
import { loadAssetImage } from './imageAssets';
import { SYMBOL_CARDS, SYMBOL_ICONS, SYMBOL_TILE_SIZE } from './art';
import { SCATTER_LABEL, SCATTER_ACCENT, SCATTER_INK, SCATTER_BADGE } from './scatterIdentity';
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
			source: new CanvasSource({
				resource: canvas,
				autoGenerateMipmaps: true,
				scaleMode: 'linear',
			}),
		});
		textures.push(t);
		return t;
	};
	const tiles = new Map<SymbolName, { card: Texture; symbol: Texture }>();
	try {
		const images = await Promise.all(
			CLUSTER_SYMBOLS.map(
				async (name) =>
					[
						name,
						await Promise.all([
							loadAssetImage(SYMBOL_CARDS[name]),
							loadAssetImage(SYMBOL_ICONS[name]),
						]),
					] as const,
			),
		);
		for (const [name, [card, symbol]] of images)
			tiles.set(name, { card: texture(canvasOf(card)), symbol: texture(canvasOf(symbol)) });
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
			art = new Container(),
			// Pinned to the cell by the board, Y-down in tile units, centred.
			cardLayer = new Container();
		view.eventMode = 'none';
		cardLayer.eventMode = 'none';
		view.addChild(art);
		// Parent follows Spine's Y-up body; content is authored Y-down in tile units.
		art.scale.set(1, -1);
		const card = new Sprite(tile.card),
			symbol = new Sprite(tile.symbol);
		for (const sprite of [card, symbol]) {
			sprite.anchor.set(0.5);
			sprite.width = W;
			sprite.height = H;
			sprite.eventMode = 'none';
		}
		const symbolScale = { x: symbol.scale.x, y: symbol.scale.y };
		const shape = () => new Graphics().roundRect(-W / 2, -H / 2, W, H, TILE_RADIUS).fill(0xffffff);
		const glow = new Graphics();
		cardLayer.addChild(glow, card);
		art.addChild(symbol);
		if (name === 'KEY') {
			// The badge follows the actual Key through landing, celebration and reel masks.
			// Never a generic board label: replacement symbols cannot inherit it.
			symbol.scale.set(symbolScale.x * 0.84, symbolScale.y * 0.84);
			symbol.position.y = -H * 0.09;
			symbolScale.x = symbol.scale.x;
			symbolScale.y = symbol.scale.y;
			cardLayer.addChild(
				new Graphics()
					.roundRect(-W / 2 + 2, -H / 2 + 2, W - 4, H - 4, TILE_RADIUS)
					.stroke({ color: SCATTER_ACCENT, width: 4 }),
			);
			const b = SCATTER_BADGE;
			const badge = new Graphics()
				.roundRect(-b.width / 2, b.y - b.height / 2, b.width, b.height, 8)
				.fill(SCATTER_INK)
				.stroke({ color: SCATTER_ACCENT, width: 2 });
			const label = new Text({
				text: SCATTER_LABEL,
				style: {
					fontFamily: 'Arial, sans-serif',
					fontWeight: '900',
					fontSize: b.fontSize,
					fill: 0xffffff,
					align: 'center',
				},
			});
			label.anchor.set(0.5);
			label.position.y = b.y;
			label.eventMode = 'none';
			art.addChild(badge, label);
		}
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
		cardLayer.addChild(light, clip);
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
			card: cardLayer,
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
				symbol.scale.set(symbolScale.x * pulse, symbolScale.y * pulse);
				shine.x = -W * 0.75 + ((f.shineX + 110) / 520) * W * 1.5;
				light.alpha = f.active;
				spark.alpha = f.sparkle;
				if (glowColor !== color) {
					glowColor = color;
					// Rim sits ON the card edge (stroke centred 3 inside, so 1 unit outside at most):
					// centred 5 outside it reached 9 past each card and overlapped the neighbour's
					// rim across the ~14-unit cell gap (user, 2026-12-07).
					glow
						.clear()
						.roundRect(-W / 2 + 3, -H / 2 + 3, W - 6, H - 6, Math.max(2, TILE_RADIUS - 3))
						.stroke({ color, width: 8, alpha: 0.9 });
				}
				glow.alpha = f.active;
			},
			/** The symbol only: the board keeps the card until the next one replaces it. */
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
