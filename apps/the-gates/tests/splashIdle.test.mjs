import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
	splashIdleWeight,
	gemGlints,
	captionPulse,
	ornamentFloat,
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
		for (let i = 0; i < 6; i++) assert.ok(Math.abs(ornamentFloat(t, i).dy) <= 6);
	}
});

test('the welcome scene applies the idle layer', () => {
	const scene = readFileSync(new URL('../src/game/gpuScene.ts', import.meta.url), 'utf8');
	assert.match(scene, /splashIdleWeight\(introAge - 1250, state\.reduced\)/);
	assert.match(scene, /badge\.addChild\(glints\)/);
});
