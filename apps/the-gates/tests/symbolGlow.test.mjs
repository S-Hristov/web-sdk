import test from 'node:test';
import assert from 'node:assert/strict';
import { SYMBOL_GLOW } from '../src/game/symbolGlow.ts';
import { SYMBOLS } from '../src/game/contract.ts';

test('every symbol keeps a paying-highlight colour', () => {
	for (const name of SYMBOLS)
		assert.equal(typeof SYMBOL_GLOW[name], 'number', `${name} retains its paying-highlight color`);
});
