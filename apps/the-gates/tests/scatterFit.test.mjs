import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scatterOverFrame } from '../src/game/scatterFit.ts';

test('Key and Wild tiles use the Scatter landing guard and above-frame layer', () => {
	const contact = { delay: 90, duration: 140 };
	assert.equal(scatterOverFrame('dropping', true, false, 229, contact), false);
	assert.equal(scatterOverFrame('dropping', true, false, 230, contact), true);
	assert.equal(scatterOverFrame('spinning', true, false, 1000, contact), false);
	assert.equal(scatterOverFrame('winning', false, false, 0, contact), true);
	assert.equal(scatterOverFrame('dropping', true, true, 0, contact), true);
	const board = readFileSync(new URL('../src/game/gpuBoard.ts', import.meta.url), 'utf8');
	assert.match(board, /\(tile.name === 'KEY' \|\| tile.name === 'WILD'\) &&\s*scatterOverFrame/);
	assert.match(board, /tile.width \/ SYMBOL_TILE_SIZE.width,\s*tile.height \/ SYMBOL_TILE_SIZE.height/);
	assert.match(board, /parent = overFrame \? keyLayer : tile.root/);
	assert.doesNotMatch(board, /keyLayer.mask\s*=/);
});
