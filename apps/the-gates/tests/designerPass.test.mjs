// Designer feedback pass, 2026-11-26 (problems.pdf): panel spacing, bet +/−, the bonus plaque,
// the options popover and the UI guide.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RULE_CONTROLS } from '../src/game/rulesPages.ts';
const src = (p) => readFileSync(new URL('../src/' + p, import.meta.url), 'utf8');
const asset = (p) => readFileSync(new URL('../static/assets/the-gates/' + p, import.meta.url), 'utf8');

test('stat cards stack title and value as one block centred in the frame well', () => {
	const panels = src('game/gpuPanels.ts');
	assert.match(panels, /y = \(top \+ bottom\) \/ 2 - \(titleH \+ gap \+ valueH\) \/ 2/);
	// Desktop well = inside the native frame's rims (stat-frame.png: rows 3–18 and 111–128).
	assert.match(panels, /return \[18 \* scale, height - 20 \* scale\] as const;/);
	for (const card of ['multiLabel', 'fsLabel', 'bonusTotalLabel']) assert.match(panels, new RegExp(`placeCard\\(\\s*${card},`));
	assert.match(panels, /const tumbleStack = stack\(tb.height, tumbleLabel.height, orbRadius \* 2 \+ 2\)/);
});

test('bonus plaque centres the amount and its caption in the navy well', () => {
	const art = src('components/GpuBonusArt.svelte');
	assert.match(art, /WELL_TOP = -42,\s*WELL_BOTTOM = 46/);
	assert.match(art, /trim: true/);
	assert.equal((art.match(/stackAward\(\);/g) ?? []).length, 2); // initial + every count-up tick
});

test('bet +/− are a matched, anti-aliased vector pair everywhere they appear', () => {
	const plus = asset('controls/bet-plus.svg'),
		minus = asset('controls/bet-minus.svg');
	for (const svg of [plus, minus]) {
		assert.doesNotMatch(svg, /crispEdges|preserveAspectRatio="none"/);
		assert.match(svg, /width="51" height="51"/);
		assert.match(svg, /<rect x="16" y="23" width="20" height="5.8828" rx="2.9414"/);
	}
	const controls = src('components/AutoplayControls.svelte');
	assert.match(controls, /src="\.\/assets\/the-gates\/controls\/bet-minus\.svg"/);
	assert.match(controls, /src="\.\/assets\/the-gates\/controls\/bet-plus\.svg"/);
	for (const file of ['components/Game.svelte', 'components/AutoplayControls.svelte', 'components/BuyMenu.svelte'])
		assert.doesNotMatch(src(file), /bet-decrease\.png|\}bet-plus\.svg/);
	// The buy menu stepper uses the design's own chevron pair (one vector, the down one rotated).
	assert.equal((src('components/BuyMenu.svelte').match(/buy\/bet-chevron\.svg/g) ?? []).length, 2);
});

test('portrait popover is attached to the bar plate from its left edge', () => {
	const bar = src('pressPlayBar.css');
	assert.match(
		bar,
		/\.pp-p-menu \.pp-menu-popup \{\s*left: -11px;\s*bottom: calc\(100% \+ 11\.5px\);\s*padding-left: 11px;/,
	);
});

test('UI guide draws the Press Play bar controls and never clips', () => {
	const rules = src('components/Rules.svelte');
	assert.doesNotMatch(rules, /ART_ROOT|hud\/|speed-fast|autoplay-en/);
	for (const glyph of ['spin', 'auto', 'turbo', 'plus', 'minus', 'menu', 'bonusMark'])
		assert.match(rules, new RegExp(`src=\\{BAR\\.${glyph}\\}`));
	assert.match(rules, /class="rules-controls" use:fitGuide/);
	assert.match(rules, /zoom = Math.max\(0\.8,/);
	assert.match(rules, /\.rules-page\[data-rules-page='7'\] \{\s*overflow-y: auto;/);
	// Every control has its own art: no generic fallback for STOP / SPACE / REPLAY / FULLSCREEN.
	assert.match(rules, /item.art === 'stop'/);
	assert.match(rules, /item.art === 'space'/);
	assert.match(rules, /item.art === 'replay'\s*\? 'auto'/);
	// One SPIN entry; the keyboard entry is titled SPACE.
	assert.equal(RULE_CONTROLS.filter((c) => c.title === 'SPIN').length, 1);
	assert.ok(RULE_CONTROLS.some((c) => c.title === 'SPACE KEY' && c.art === 'space'));
	assert.match(src('i18n/index.ts'), /'SPACE KEY': 'Space'/);
});
