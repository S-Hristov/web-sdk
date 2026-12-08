import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
	WIN_LAYERS,
	WIN_LAYER_FILES,
	WIN_SYMBOLS,
	WIN_SYMBOL_SLOTS,
	WIN_ENTRY,
	winLayerFrame,
	winLayerSrc,
	winSymbolFrame,
	winStageFit,
} from '../src/game/winLayers.ts';
import { SYMBOL_ICONS } from '../src/game/art.ts';

const file = (src) => new URL(`../static/${src.slice(2)}`, import.meta.url);
/** WebP VP8X canvas size (24-bit little-endian, minus one). */
const webpSize = (src) => {
	const b = readFileSync(file(src));
	assert.equal(b.toString('ascii', 12, 16), 'VP8X', src);
	return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
};

test('every tier ships its Figma layers @2x, in the Figma boxes, with one shared amount plate', () => {
	assert.deepEqual(Object.keys(WIN_LAYERS), ['sweet', 'wild', 'epic', 'mythic', 'legendary', 'max']);
	for (const [art, layers] of Object.entries(WIN_LAYERS)) {
		const names = layers.map((l) => l.name);
		for (const required of ['glow', 'rays', 'crest', 'banner', 'gem-left', 'gem-right', 'text-tier', 'text-win', 'amount-plate', 'bloom', 'sparkles'])
			assert.ok(names.includes(required), `${art}: ${required}`);
		// The words sit over the banner; the glow is the bottom layer.
		assert.equal(names[0], 'glow');
		assert.ok(names.indexOf('text-win') > names.indexOf('banner'));
		for (const layer of layers) {
			const src = winLayerSrc(art, layer.name);
			assert.ok(existsSync(file(src)), src);
			const [w, h] = webpSize(src);
			assert.ok(Math.abs(w - layer.width * 2) <= 2 && Math.abs(h - layer.height * 2) <= 2, `${src} ${w}x${h}`);
		}
	}
	assert.equal(new Set(WIN_LAYER_FILES.filter((f) => f.endsWith('amount-plate.webp'))).size, 1);
	const provenance = JSON.parse(readFileSync(file('./assets/the-gates/wins-v6/provenance.json'), 'utf8'));
	for (const src of WIN_LAYER_FILES) assert.ok(provenance.assets[src.replace('./assets/the-gates/wins-v6/', '')], src);
});

test('tier word drops from the top, WIN rises from the bottom, wings unfold, and all settle on the Figma pose', () => {
	assert.ok(winLayerFrame('text-tier', WIN_ENTRY.tier[0] + 20).y < -300, 'tier word starts above');
	assert.ok(winLayerFrame('text-win', WIN_ENTRY.win[0] + 20).y > 300, 'WIN starts below');
	assert.ok(winLayerFrame('wing-left', WIN_ENTRY.wings[0] + 20).rotation > 0.5, 'left wing folded in');
	assert.ok(winLayerFrame('wing-right', WIN_ENTRY.wings[0] + 20).rotation < -0.5, 'right wing folded in');
	const settled = 2200;
	for (const layers of Object.values(WIN_LAYERS))
		for (const { name } of layers) {
			const f = winLayerFrame(name, settled);
			assert.ok(Math.abs(f.x) <= 6 && Math.abs(f.y) <= 6, `${name} position`);
			assert.ok(Math.abs(f.scaleX - 1) <= 0.06 && Math.abs(f.scaleY - 1) <= 0.06, `${name} scale`);
			if (name !== 'rays') assert.ok(Math.abs(f.rotation) <= 0.1, `${name} rotation`);
			assert.ok(f.alpha > 0.4 && f.alpha <= 1, `${name} alpha`);
		}
	// Idle keeps moving: rays turn, glows breathe.
	assert.notEqual(winLayerFrame('rays', 3000).rotation, winLayerFrame('rays', 4000).rotation);
	assert.notEqual(winLayerFrame('bloom', 3000).scaleX, winLayerFrame('bloom', 3600).scaleX);
});

test('reduced motion shows the Figma pose with a fade only', () => {
	for (const layers of Object.values(WIN_LAYERS))
		for (const { name } of layers) {
			const f = winLayerFrame(name, 1000, true);
			assert.deepEqual(f, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, alpha: 1 });
		}
	assert.deepEqual(winSymbolFrame(1, 1000, true), { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, alpha: 1 });
});

test('each tier has its own signature symbols that spin in after the plate', () => {
	const pairs = Object.values(WIN_SYMBOLS).map((p) => p.join());
	assert.equal(new Set(pairs).size, pairs.length, 'no two tiers share a pair');
	for (const pair of Object.values(WIN_SYMBOLS)) for (const name of pair) assert.ok(SYMBOL_ICONS[name], name);
	assert.equal(WIN_SYMBOL_SLOTS.length, 2);
	assert.equal(winSymbolFrame(0, WIN_ENTRY.symbols[0] - 1).alpha, 0);
	assert.ok(WIN_ENTRY.symbols[0] > WIN_ENTRY.plate[0]);
	const settled = winSymbolFrame(0, 2600);
	assert.ok(Math.abs(settled.scaleX - 1) < 1e-6 && settled.alpha === 1);
});

test('stage fits the viewport; portrait keeps the central 940 units', () => {
	const desktop = winStageFit(1200, 670);
	assert.equal(desktop.scale, 1);
	assert.equal(desktop.x, 0);
	const phone = winStageFit(390, 844);
	assert.ok(Math.abs(phone.scale - 390 / 940) < 1e-9);
	const gpu = readFileSync(new URL('../src/components/GpuWinArt.svelte', import.meta.url), 'utf8');
	assert.match(gpu, /winStageFit\(bounds\.width, bounds\.height\)/);
	assert.doesNotMatch(gpu, /loadRig|findBone/);
});
