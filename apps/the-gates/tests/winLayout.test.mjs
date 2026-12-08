import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { celebrationCount, WIN_COMPOSITION, WIN_TIER_COMPOSITION } from '../src/game/winLayout.ts';

test('Pixi celebration count progresses, settles exactly, and preserves tiny/large targets', () => {
	for (const target of [0, 0.000025, 20000, 12333444, Number.MAX_SAFE_INTEGER]) {
		assert.deepEqual(celebrationCount(target, 0, 5250, false), { value: 0, done: false });
		let prior = 0;
		for (let t = 0; t < 5250; t += 17) {
			const p = celebrationCount(target, t, 5250, false);
			assert.ok(p.value >= prior && p.value <= target);
			prior = p.value;
		}
		assert.deepEqual(celebrationCount(target, 5250, 5250, false), { value: target, done: true });
		assert.deepEqual(celebrationCount(target, 0, 5250, true), { value: target, done: true });
		assert.deepEqual(celebrationCount(target, 0, 0, false), { value: target, done: true });
	}
});
test('skip eases from current value to exact final value in 120ms', () => {
	const target = 12345,
		start = 1000,
		duration = 5250;
	assert.equal(
		celebrationCount(target, start, duration, false, start).value,
		celebrationCount(target, start, duration, false).value,
	);
	assert.equal(celebrationCount(target, start + 119, duration, false, start).done, false);
	assert.deepEqual(celebrationCount(target, start + 120, duration, false, start), {
		value: target,
		done: true,
	});
});
test('win screen draws the live amount on the designer plate, fitted to it', () => {
	const win = readFileSync(new URL('../src/components/WinScreen.svelte', import.meta.url), 'utf8');
	assert.match(win, /<GpuWinArt/);
	assert.doesNotMatch(win, /<CountUp|win-award/);
	const gpu = readFileSync(new URL('../src/components/GpuWinArt.svelte', import.meta.url), 'utf8');
	assert.match(gpu, /new Text\(/);
	assert.match(gpu, /plate\.view\.addChild\(label\)/);
	assert.match(gpu, /Math\.max\(1, reserve\)/);
});
