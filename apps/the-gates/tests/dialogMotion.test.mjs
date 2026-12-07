import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = (p) => readFileSync(new URL('../src/' + p, import.meta.url), 'utf8');

test('every dialog fades its backdrop and pops its panel in, and leaves with a quick fade', () => {
	for (const file of ['components/Modal.svelte', 'components/ReplaySummary.svelte']) {
		const code = src(file);
		assert.match(code, /in:backdropIn\s+out:backdropOut/, file);
		assert.match(code, /in:panelIn\s+out:panelOut/, file);
	}
	const buy = src('components/BuyMenu.svelte');
	assert.match(buy, /in:backdropIn\s+out:backdropOut/);
	assert.match(buy, /out:panelOut/);
	// Cards and stepper arrive one after another; |global because they sit in {#each} blocks
	// that are created together with the dialog (local intros would be skipped).
	assert.equal((buy.match(/in:cardIn\|global=\{\{ index/g) ?? []).length, 3);
	assert.match(buy, /index: index \+ 2/);
	assert.match(buy, /index: 2 \+ BONUSES\.length/);
});

test('motion respects reduced motion and a leaving dialog never blocks the next one', () => {
	const motion = src('game/dialogMotion.ts');
	const transitions = [...motion.matchAll(/export function (\w+)\([^)]*\): TransitionConfig \{\n\tif \(motionReduced\(\)\) return \{ duration: 0 \};/g)].map((m) => m[1]);
	assert.deepEqual(transitions.sort(), ['backdropIn', 'backdropOut', 'cardIn', 'panelIn', 'panelOut']);
	assert.match(motion, /runtime\.reduced/);
	assert.match(motion, /prefers-reduced-motion: reduce/);
	for (const name of ['backdropOut', 'panelOut']) {
		const body = motion.slice(motion.indexOf(`function ${name}`), motion.indexOf('\n}\n', motion.indexOf(`function ${name}`)));
		assert.match(body, /pointer-events:none/, name);
		assert.match(body, /duration: DIALOG_OUT_MS/, name);
	}
	assert.match(motion, /DIALOG_OUT_MS = 150/);
});
