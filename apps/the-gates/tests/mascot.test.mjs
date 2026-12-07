import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { mascotSource, mascotClip, mascotBox, MASCOT_CLIPS, MASCOT_FILES, MASCOT_PORTRAIT_BOX } from '../src/game/mascot.ts';
import { runtimeAssets } from '../tools/package-assets.mjs';
import { statPanelLayout } from '../src/game/panelLayout.ts';

const UA = {
	safariMac:
		'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
	safariIos:
		'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
	chromeMac:
		'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
	chromeIos:
		'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/124.0 Mobile/15E148 Safari/604.1',
	edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0',
	firefox: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.4; rv:125.0) Gecko/20100101 Firefox/125.0',
	android:
		'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
};

test('Safari gets HEVC alpha, every other engine VP9 alpha (Chrome on Mac would draw hvc1 on black)', () => {
	for (const [clip, name] of [['base', 'sefi-v3'], ['bonus', 'sefi-bonus']]) {
		assert.match(mascotSource(UA.safariMac, clip), new RegExp(`/${name}\\.mp4$`));
		assert.match(mascotSource(UA.safariIos, clip), new RegExp(`/${name}\\.mp4$`));
		for (const ua of [UA.chromeMac, UA.chromeIos, UA.edge, UA.firefox, UA.android])
			assert.match(mascotSource(ua, clip), new RegExp(`/${name}\\.webm$`), ua);
	}
});

test('desktop shows the base Sefi in the base game and the bonus Sefi during a bonus', () => {
	assert.equal(mascotClip({ layoutWidth: 1200, bonus: false, entered: true }), 'base');
	assert.equal(mascotClip({ layoutWidth: 1200, bonus: true, entered: true }), 'bonus');
	assert.equal(mascotClip({ layoutWidth: 1200, bonus: false, entered: false }), null);
	assert.equal(mascotClip({ layoutWidth: 360, bonus: false, entered: true }), 'base');
	assert.equal(mascotClip({ layoutWidth: 360, bonus: true, entered: true }), null);
	assert.equal(mascotClip({ layoutWidth: 360, bonus: false, entered: false }), null);
	for (const bonus of [false, true])
		assert.equal(mascotClip({ layoutWidth: 800, bonus, entered: true }), null);
});

test('mascot boxes keep the video aspect, clear the board and stay inside the stage above the HUD', () => {
	for (const [name, { box, video }] of Object.entries(MASCOT_CLIPS)) {
		assert.ok(Math.abs(box.width / box.height - video.width / video.height) < 0.005, name);
		assert.ok(box.left >= 980, `${name}: right of the board frame`);
		assert.ok(box.left + box.width <= 1200, `${name}: inside the 1200px stage`);
		assert.ok(box.top + box.height <= 580, `${name}: feet above the HUD bar`);
	}
	const p = MASCOT_PORTRAIT_BOX,
		video = MASCOT_CLIPS.base.video;
	assert.equal(mascotBox('base', 360), p);
	assert.equal(mascotBox('base', 1200), MASCOT_CLIPS.base.box);
	assert.ok(Math.abs(p.width / p.height - video.width / video.height) < 0.005, 'portrait aspect');
	assert.ok(p.left >= 250 && p.left + p.width <= 360, 'portrait: right of the logo, inside the stage');
	const { totalWin } = statPanelLayout(1200, 0, true);
	assert.ok(MASCOT_CLIPS.bonus.box.top >= totalWin.y + totalWin.height, 'bonus Sefi under TOTAL WIN');
});

test('mascot files ship and are kept by the packager', async () => {
	const { keep } = await runtimeAssets();
	for (const file of MASCOT_FILES) {
		assert.ok(keep.has(`assets/the-gates/mascot/${file}`), file);
		assert.ok(statSync(new URL(`../static/assets/the-gates/mascot/${file}`, import.meta.url)).size > 0);
	}
	const provenance = JSON.parse(
		readFileSync(new URL('../static/assets/the-gates/mascot/provenance.json', import.meta.url), 'utf8'),
	);
	assert.deepEqual(Object.keys(provenance.assets).sort(), [
		'sefi-bonus.mp4',
		'sefi-bonus.webm',
		'sefi-v3.mp4',
		'sefi-v3.webm',
	]);
	// v3 idle: the handoff's own placement (frame (960,336) @1x, crop offset (23,10)).
	assert.deepEqual(MASCOT_CLIPS.base.box, { left: 983, top: 346, width: 187, height: 211 });
});
