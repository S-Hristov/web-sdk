import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { statPanelLayout } from '../src/game/panelLayout.ts';

const css = readFileSync(new URL('../src/figma.css', import.meta.url), 'utf8');
const LOGO_WIDTH = 197.58;
const centre = (b) => b.x + b.width / 2;

test('desktop and compact logos sit centred over their stat cards, which share one column', () => {
	const desktop = statPanelLayout(1200, 0, false);
	assert.equal(desktop.tumbles.x, desktop.multiplier.x);
	const left = +css.match(/\.game-logo \{\n\tposition: absolute;\n[^}]*?left: ([\d.]+)px/)[1];
	assert.ok(Math.abs(left + LOGO_WIDTH / 2 - centre(desktop.tumbles)) < 0.01);

	const compact = statPanelLayout(800, 0, false);
	assert.equal(compact.tumbles.x, compact.multiplier.x);
	// The last compact rule wins the cascade.
	const rule = [...css.matchAll(/\.figma-layout\.compact \.game-logo \{[^}]*left: ([\d.]+)px[^}]*scale\(([\d.]+)\)/g)].at(-1);
	assert.ok(Math.abs(+rule[1] + (LOGO_WIDTH * +rule[2]) / 2 - centre(compact.tumbles)) < 0.01);
});

test('logo is the flattened Figma logo_v2 and its glints sit on its four gems', async () => {
	const { LOGO_ART } = await import('../src/game/logoArt.ts');
	const { LOGO_GEMS } = await import('../src/game/splashIdle.ts');
	const png = readFileSync(new URL(`../static/${LOGO_ART.src.slice(2)}`, import.meta.url));
	assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [LOGO_ART.width, LOGO_ART.height]);
	// Top/bottom gems on the centre line, left/right mirrored.
	assert.ok(Math.abs(LOGO_GEMS[0].x - LOGO_ART.width / 2) < 12 && Math.abs(LOGO_GEMS[2].x - LOGO_ART.width / 2) < 12);
	assert.ok(Math.abs(LOGO_GEMS[1].x + LOGO_GEMS[3].x - LOGO_ART.width) < 12);
});
