import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
	splashIdleWeight,
	gemGlints,
	captionPulse,
	SPLASH_IDLE_FADE_MS,
} from '../src/game/splashIdle.ts';

test('splash idle motion waits for the entrance, eases in and stays off for reduced motion', () => {
	assert.equal(splashIdleWeight(-1), 0);
	assert.equal(splashIdleWeight(0), 0);
	assert.ok(splashIdleWeight(SPLASH_IDLE_FADE_MS / 2) > 0);
	assert.equal(splashIdleWeight(SPLASH_IDLE_FADE_MS), 1);
	assert.equal(splashIdleWeight(5000, true), 0);
});

test('one gem glints at a time and the motion stays small', () => {
	for (let t = 0; t < 6400; t += 37) {
		const lit = gemGlints(t).filter((g) => g.size > 0);
		assert.ok(lit.length <= 1, `t=${t}`);
		const pulse = captionPulse(t);
		assert.ok(pulse.scale >= 1 && pulse.scale <= 1.05 && pulse.alpha >= 0.82 && pulse.alpha <= 1);
	}
});

test('the welcome scene applies the idle layer', () => {
	const scene = readFileSync(new URL('../src/game/gpuScene.ts', import.meta.url), 'utf8');
	assert.match(scene, /splashIdleWeight\(introAge - 1250, state\.reduced\)/);
	assert.match(scene, /badge\.addChild\(glints\)/);
});

test('splash symbols drop in turn, hop once when the third card lands, then hold still', async () => {
	const { ornamentDrop, THIRD_CARD_LANDS_MS, landingIntroFrame } = await import('../src/game/entryMotion.ts');
	assert.ok(Math.abs(landingIntroFrame(THIRD_CARD_LANDS_MS).cards[2]) < 1e-9, 'third card has landed');
	for (let i = 0; i < 6; i++) {
		assert.equal(ornamentDrop(0, i).fall, 1, 'starts above the screen');
		const rest = ornamentDrop(THIRD_CARD_LANDS_MS - 1, i);
		assert.deepEqual([rest.fall, rest.hop], [0, 0], 'resting before the hop');
		assert.ok(ornamentDrop(THIRD_CARD_LANDS_MS + 150, i).hop > 10, 'hops when the card lands');
		for (const t of [THIRD_CARD_LANDS_MS + 500, 3000, 9000])
			assert.deepEqual(ornamentDrop(t, i), { fall: 0, hop: 0, rotation: 0 }, 'no idle motion');
		assert.deepEqual(ornamentDrop(100, i, true), { fall: 0, hop: 0, rotation: 0 });
	}
	assert.ok(ornamentDrop(100, 0).fall < ornamentDrop(100, 5).fall, 'staggered');
	const scene = readFileSync(new URL('../src/game/gpuScene.ts', import.meta.url), 'utf8');
	assert.doesNotMatch(scene, /ornamentFloat/);
});
