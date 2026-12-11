import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
	SCATTER_LABEL,
	SCATTER_ACCENT,
	SCATTER_INK,
	SCATTER_BADGE,
} from '../src/game/scatterIdentity.ts';

test('Scatter identity is explicit, high contrast and inside its tile', () => {
	assert.equal(SCATTER_LABEL, 'SCATTER');
	assert.notEqual(SCATTER_ACCENT, SCATTER_INK);
	assert.ok(SCATTER_BADGE.width <= 220);
	assert.ok(SCATTER_BADGE.y + SCATTER_BADGE.height / 2 <= 90);
	assert.ok(SCATTER_BADGE.fontSize >= 36);
});
test('Only the Key receives the same permanent badge in GPU and DOM renderers', () => {
	const gpu = readFileSync(new URL('../src/game/gpuClusterSymbols.ts', import.meta.url), 'utf8');
	const dom = readFileSync(new URL('../src/components/Symbol.svelte', import.meta.url), 'utf8');
	assert.match(gpu, /if \(name === 'KEY'\) \{[\s\S]*text: SCATTER_LABEL/);
	assert.match(gpu, /art.addChild\(badge, label\)/);
	assert.match(dom, /\{#if name === 'KEY'\}.*scatter-badge/);
	assert.match(dom, /name === 'KEY' \? SCATTER_LABEL/);
});
