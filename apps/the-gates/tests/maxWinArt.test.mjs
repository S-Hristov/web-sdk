import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('cap shows the MAX WIN layer set (Figma win_max_layers) and holds 4.5 seconds', () => {
	const screen = read('src/components/WinScreen.svelte');
	assert.doesNotMatch(screen, /<h2|celebration-label/);
	assert.match(screen, /const art = \$derived\(capped \? 'max' : tier.key\)/);
	assert.match(screen, /const title = \$derived\(t\(capped \? 'MAX WIN' : tier.title\)\)/);
	assert.match(read('src/game/presentation.ts'), /capAutoClose: 4500/);
});
