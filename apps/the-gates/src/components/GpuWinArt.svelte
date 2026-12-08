<script lang="ts">
	import { untrack, onMount } from 'svelte';
	import { Container, Graphics, Sprite, Text } from 'pixi.js';
	import { runtime } from '../game/playback.svelte';
	import { useGpu } from '../game/gpuContext';
	import { loadAssetImage } from '../game/imageAssets';
	import { SYMBOL_ICONS } from '../game/art';
	import { hornBells, winTrumpetBlast } from '../game/winCoins';
	import { winExitFrame } from '../game/winMotion';
	import { celebrationCount } from '../game/winLayout';
	import {
		WIN_LAYERS,
		WIN_STAGE,
		WIN_SYMBOLS,
		WIN_SYMBOL_SIZE,
		WIN_SYMBOL_SLOTS,
		winLayerFrame,
		winLayerPivot,
		winLayerSrc,
		winStageFit,
		winSymbolFrame,
		type LayerFrame,
		type WinArtKey,
	} from '../game/winLayers';
	/**
	 * Win screens v6: the designer's separate layers (Figma 11798:23628…23697) animated in code:
	 * the tier word drops from the top, WIN rises from the bottom, wings unfold and flap, rays turn,
	 * glows breathe, and each tier's signature symbols spin in beside the amount plate. Coins burst
	 * from the banner's two gems on the old trumpet beat.
	 */
	let {
		art,
		amount,
		countMs,
		format,
		reduced = false,
		onready,
	}: {
		art: WinArtKey;
		amount: number;
		countMs: number;
		format: (value: number, target?: number) => string;
		reduced?: boolean;
		onready?: (value: boolean) => void;
	} = $props();
	const gpu = useGpu();
	let host = $state<HTMLDivElement>(),
		ready = $state(false);
	onMount(() => {
		runtime.counting = !reduced;
		return () => {
			runtime.counting = false;
		};
	});
	const apply = (view: Container, base: { x: number; y: number }, f: LayerFrame, extra = 1) => {
		view.position.set(base.x + f.x, base.y + f.y);
		view.scale.set(f.scaleX * extra, f.scaleY * extra);
		view.rotation = f.rotation;
		view.alpha = f.alpha;
	};
	$effect(() => {
		const engine = gpu.engine,
			element = host,
			key = art,
			target = amount,
			duration = countMs;
		if (!engine || !element) return;
		const layers = WIN_LAYERS[key],
			symbols = WIN_SYMBOLS[key];
		let dead = false,
			remove = () => {},
			bounds: DOMRect;
		const overlay = element.closest<HTMLElement>('[data-pixi-overlay]');
		const layout = () => {
			bounds = (overlay ?? element).getBoundingClientRect();
		};
		const observer = new ResizeObserver(() => {
			layout();
			engine.invalidate();
		});
		observer.observe(overlay ?? element);
		// Coins only ever come from the banner gems: register them before the art has loaded, so
		// the coin layer never falls back to its centre fountain for the first frames.
		const gems = layers.filter((l) => l.name === 'gem-left' || l.name === 'gem-right');
		const gemBells = (offsetY: number) => {
			const origin = engine.origin,
				fit = winStageFit(bounds.width, bounds.height),
				x0 = bounds.left - origin.left + fit.x,
				y0 = bounds.top - origin.top + fit.y + offsetY;
			return gems.map((l) => ({
				x: x0 + (l.x + l.width / 2) * fit.scale,
				y: y0 + (l.y + l.height / 2) * fit.scale,
				dx: (l.name === 'gem-left' ? -1 : 1) * 0.75,
				dy: -0.66,
				radius: (l.width / 2) * fit.scale,
			}));
		};
		layout();
		hornBells.list = reduced ? [] : gemBells(0);
		hornBells.blast = 0;
		hornBells.cycle = -1;
		void Promise.all([
			Promise.all(layers.map((layer) => loadAssetImage(winLayerSrc(key, layer.name)))),
			Promise.all(symbols.map((name) => loadAssetImage(SYMBOL_ICONS[name]))),
			document.fonts.ready,
		])
			.then(([layerImages, symbolImages]) => {
				if (dead) return;
				layout();
				const root = new Container(),
					stage = new Container();
				root.addChild(stage);
				const views = layers.map((layer, i) => {
					const pivot = winLayerPivot(layer.name),
						sprite = new Sprite(engine.texture(layerImages[i])),
						view = new Container();
					sprite.anchor.set(pivot.x, pivot.y);
					sprite.width = layer.width;
					sprite.height = layer.height;
					view.addChild(sprite);
					view.label = layer.name;
					return {
						layer,
						view,
						base: { x: layer.x + pivot.x * layer.width, y: layer.y + pivot.y * layer.height },
					};
				});
				// Live amount on the plate, scaled with it.
				const plate = views.find((v) => v.layer.name === 'amount-plate')!;
				const label = new Text({
					text: untrack(() => format(target, target)),
					style: {
						fontFamily: 'GatesCartoon',
						fontSize: 40,
						fontWeight: '400',
						fill: 0xf4fbff,
						stroke: { color: 0x052746, width: 6, join: 'round' },
						align: 'center',
						dropShadow: { color: 0x052746, alpha: 1, blur: 0, distance: 2, angle: Math.PI / 2 },
					},
				});
				label.anchor.set(0.5);
				label.y = -2;
				const room = plate.layer.width - 56,
					reserve = label.getLocalBounds().width;
				label.scale.set(Math.min(1, room / Math.max(1, reserve)));
				plate.view.addChild(label);
				element.dataset.displayedAmount = label.text;
				// Signature symbols, with a soft halo, just above the plate in the stack.
				const symbolViews = symbols.map((name, i) => {
					const view = new Container(),
						halo = new Graphics(),
						icon = new Sprite(engine.texture(symbolImages[i]));
					for (const [r, a] of [
						[0.62, 0.05],
						[0.5, 0.08],
						[0.38, 0.11],
					])
						halo.circle(0, 0, WIN_SYMBOL_SIZE * r).fill({ color: 0xffe28a, alpha: a });
					icon.anchor.set(0.5);
					// Card-less icons keep the tile framing (art ~75% of the box).
					icon.scale.set((WIN_SYMBOL_SIZE * 1.3) / Math.max(icon.texture.width, icon.texture.height));
					view.addChild(halo, icon);
					view.label = `symbol-${name}`;
					return { view, halo, base: WIN_SYMBOL_SLOTS[i] };
				});
				for (const v of views) {
					stage.addChild(v.view);
					if (v === plate) for (const s of symbolViews) stage.addChild(s.view);
				}
				const glow = views.find((v) => v.layer.name === 'glow');
				const started = performance.now();
				let finishAt: number | null = null;
				remove = engine.register({
					root,
					overlay,
					priority: 20,
					layout,
					draw: (_dt, now) => {
						const state = untrack(() => ({
								reduced,
								finish: runtime.finishCount,
								exitAt: runtime.winExitAt,
							})),
							elapsed = now - started;
						if (state.finish && finishAt === null) finishAt = elapsed;
						const count = celebrationCount(target, elapsed, duration, state.reduced, finishAt);
						if (count.done && runtime.counting) runtime.counting = false;
						const text = untrack(() => format(count.value, target));
						if (label.text !== text) {
							label.text = text;
							label.scale.set(
								Math.min(1, room / Math.max(1, reserve, label.getLocalBounds().width)),
							);
							element.dataset.displayedAmount = text;
						}
						const origin = engine.origin,
							fit = winStageFit(bounds.width, bounds.height);
						stage.scale.set(fit.scale);
						stage.position.set(bounds.left - origin.left + fit.x, bounds.top - origin.top + fit.y);
						for (const v of views) {
							// The glow is a full-stage vignette: stretch it to cover the whole screen.
							const cover =
								v === glow
									? Math.max(
											bounds.width / (WIN_STAGE.width * fit.scale),
											bounds.height / (WIN_STAGE.height * fit.scale),
										)
									: 1;
							apply(v.view, v.base, winLayerFrame(v.layer.name, elapsed, state.reduced), cover);
						}
						symbolViews.forEach((s, i) => {
							const f = winSymbolFrame(i, elapsed, state.reduced);
							apply(s.view, s.base, f);
							s.halo.alpha = state.reduced ? 1 : 0.7 + 0.3 * Math.sin(elapsed / 380 + i);
						});
						const exit = winExitFrame(
							state.exitAt ? now - state.exitAt : 0,
							engine.app.screen.height + WIN_STAGE.height * fit.scale,
							state.reduced,
						);
						root.y = exit.y;
						root.alpha = exit.alpha;
						// Coins burst from the banner gems, outward and up, on the blast beat.
						const blast = state.exitAt ? { value: 0, cycle: -1 } : winTrumpetBlast(elapsed, state.reduced);
						hornBells.list = state.reduced || state.exitAt ? [] : gemBells(root.y);
						hornBells.blast = blast.value;
						hornBells.cycle = blast.cycle;
						if (!ready) ready = true;
						return !state.reduced || elapsed < 200 || (state.exitAt > 0 && !exit.done);
					},
				});
			})
			.catch((error) => {
				if (!dead) gpu.error = String(error);
			});
		return () => {
			dead = true;
			observer.disconnect();
			remove();
			hornBells.list = [];
			hornBells.cycle = -1;
			ready = false;
			runtime.counting = false;
		};
	});
	$effect(() => {
		reduced;
		runtime.winExitAt;
		gpu.engine?.invalidate();
	});
	$effect(() => onready?.(ready));
</script>

<div
	bind:this={host}
	class="gpu-win-art"
	data-renderer="pixi-webgl"
	data-win-layers={`wins-v6/${art}`}
	data-final-amount={amount}
	role="img"
	aria-label={format(amount, amount)}
></div>

<style>
	.gpu-win-art {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
</style>
