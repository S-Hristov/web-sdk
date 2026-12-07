<script lang="ts">
	import { onMount } from 'svelte';
	import FitNumber from './FitNumber.svelte';
	import Icon from './Icon.svelte';
	import { t } from '../i18n';
	import { COSTS, type Mode } from '../game/contract';
	import { holdBetStep } from '../game/holdBetStep';
	import { installModalFocus } from '../game/modalFocus';
	import { backdropIn, backdropOut, cardIn, panelOut } from '../game/dialogMotion';
	import type { BuyFit } from '../game/buyLayout';

	/** Figma 11593:106252 — feature cards (Activate) over bonus cards (Buy), bet stepper below.
	 * Mystery Extreme is a fourth bonus card the design predates. */
	let {
		fit,
		mode,
		busy,
		betAmount,
		canLower,
		canRaise,
		money,
		available,
		choose,
		stepBet,
		close,
	}: {
		fit: BuyFit;
		mode: string;
		busy: boolean;
		betAmount: number;
		canLower: boolean;
		canRaise: boolean;
		money: (amount: number) => string;
		available: (key: Mode) => boolean;
		choose: (key: Mode) => void;
		stepBet: (direction: -1 | 1) => void;
		close: () => void;
	} = $props();

	// Literal paths so tools/package-assets.mjs keeps every file in the build.
	const FEATURES = [
		{ key: 'CHANCE', art: './assets/the-gates/buy/extra-chance.webp' },
		{ key: 'FEATURE', art: './assets/the-gates/buy/feature-spin.webp' },
	] as const;
	const BONUSES = [
		{ key: 'BONUS', art: './assets/the-gates/buy/normal-bonus.webp' },
		{ key: 'SUPER', art: './assets/the-gates/buy/super-bonus.webp' },
		{ key: 'MYSTERY', art: './assets/the-gates/buy/mystery-bonus.webp' },
		// Separate RGS mode; shares the Mystery art, recoloured cyan so the two never read as one.
		{ key: 'MYSTERY_EXTREME', art: './assets/the-gates/buy/mystery-bonus.webp' },
	] as const;

	const action = (key: Mode) =>
		!available(key)
			? t('LOW BALANCE')
			: key === 'CHANCE' || key === 'FEATURE'
				? t(mode === key ? 'DEACTIVATE' : 'ACTIVATE')
				: t('BUY');

	let overlay: HTMLDivElement;
	onMount(() => installModalFocus(overlay, { close }));
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<div
	class="modal-overlay buy-overlay"
	bind:this={overlay}
	role="dialog"
	aria-modal="true"
	aria-label={t('FEATURES')}
	tabindex="-1"
	data-pixi-overlay
	in:backdropIn
	out:backdropOut
	onclick={(event) => {
		if (event.target === event.currentTarget) close();
	}}
>
	<button class="modal-screen-close icon-button" aria-label={t('CLOSE')} onclick={close}
		><Icon name="close" /></button
	>
	<div
		out:panelOut
		class="buy-menu"
		data-layout={fit.layout}
		style={`width:${fit.width * fit.scale}px;height:${fit.height * fit.scale}px`}
	>
		<div class="buy-sheet" style={`width:${fit.width}px;height:${fit.height}px;zoom:${fit.scale}`}>
			<div class="buy-features">
				{#each FEATURES as card, index (card.key)}<button
						in:cardIn|global={{ index }}
						class="buy-card feature-card"
						data-mode={card.key}
						onclick={() => choose(card.key)}
						title={available(card.key) ? t(card.key) : t('ERROR BALANCE')}
						aria-pressed={mode === card.key}
						disabled={!available(card.key)}
					>
						<img class="feature-glow" src="./assets/the-gates/buy/card-glow.svg" alt="" draggable="false" />
						<span class="feature-shade"></span>
						<img class="feature-art" src={card.art} alt="" draggable="false" />
						<span class="feature-copy">
							<span class="buy-title">{t(card.key)}</span>
							<span class="buy-desc">{t(`${card.key} DESC`)}</span>
						</span>
						<span class="feature-bar">
							<span class="feature-price"><FitNumber text={money(betAmount * COSTS[card.key])} /></span>
							<span class="feature-action"><span class="action-label">{action(card.key)}</span></span>
						</span>
					</button>{/each}
			</div>
			<div class="buy-bonuses">
				{#each BONUSES as card, index (card.key)}<button
						in:cardIn|global={{ index: index + 2 }}
						class="buy-card bonus-card"
						data-mode={card.key}
						onclick={() => choose(card.key)}
						title={available(card.key) ? t(card.key) : t('ERROR BALANCE')}
						disabled={!available(card.key)}
					>
						<img class="bonus-art" src={card.art} alt="" draggable="false" />
						<span class="bonus-shade"></span>
						<span class="bonus-copy">
							<span class="buy-title">{t(card.key)}</span>
							<span class="buy-desc">{t(`${card.key} DESC`)}</span>
							<span class="bonus-price"><FitNumber text={money(betAmount * COSTS[card.key])} /></span>
							<span class="bonus-action">
								<img class="bonus-rim" src="./assets/the-gates/buy/buy-button-rim.png" alt="" draggable="false" />
								<img class="bonus-face" src="./assets/the-gates/buy/buy-button-face.png" alt="" draggable="false" />
								<span class="action-label">{action(card.key)}</span>
							</span>
						</span>
					</button>{/each}
			</div>
			<div class="buy-stepper" in:cardIn|global={{ index: 2 + BONUSES.length }} aria-label={t('BASE BET')}>
				<button
					class="stepper-arrow down"
					aria-label={`${t('BET')} −`}
					disabled={busy || !canLower}
					use:holdBetStep={() => stepBet(-1)}
					><img src="./assets/the-gates/buy/bet-chevron.svg" alt="" draggable="false" /></button
				>
				<span class="stepper-value">
					<span class="stepper-label">{t('BET LABEL')}</span>
					<strong><FitNumber text={money(betAmount)} /></strong>
				</span>
				<button
					class="stepper-arrow"
					aria-label={`${t('BET')} +`}
					disabled={busy || !canRaise}
					use:holdBetStep={() => stepBet(1)}
					><img src="./assets/the-gates/buy/bet-chevron.svg" alt="" draggable="false" /></button
				>
			</div>
		</div>
	</div>
</div>

<style>
	.buy-overlay {
		padding: 0;
		background: rgba(3, 19, 43, 0.45);
	}
	.buy-overlay:has([data-layout='portrait']) {
		background: rgba(3, 19, 43, 0.72);
	}
	.buy-menu {
		position: relative;
		flex: none;
	}
	.buy-sheet {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		transform-origin: 0 0;
	}
	.buy-features,
	.buy-bonuses {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		width: 100%;
	}
	[data-layout='portrait'] .buy-features {
		flex-direction: column;
	}

	.buy-card {
		all: unset;
		box-sizing: border-box;
		position: relative;
		display: block;
		overflow: clip;
		border: 1px solid #edbd4f;
		border-radius: 13px;
		cursor: pointer;
		isolation: isolate;
		transition:
			transform 120ms ease,
			box-shadow 120ms ease,
			filter 120ms ease;
	}
	.buy-card:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 8px 22px rgba(3, 10, 30, 0.45);
	}
	.buy-card:active:not(:disabled) {
		transform: translateY(1px);
	}
	.buy-card:focus-visible {
		outline: 3px solid #ffd500;
		outline-offset: 3px;
	}
	.buy-card:disabled {
		cursor: not-allowed;
		filter: grayscale(0.7) brightness(0.7);
	}
	.buy-card[aria-pressed='true'] {
		box-shadow:
			0 0 0 2px #ffd500,
			0 0 22px rgba(255, 213, 0, 0.55);
	}
	.buy-card img {
		position: absolute;
		display: block;
		max-width: none;
		pointer-events: none;
		user-select: none;
	}

	.buy-title {
		display: block;
		font: 400 22px/32.528px GatesCartoon, system-ui;
		letter-spacing: 2.2769px;
		text-transform: uppercase;
		white-space: nowrap;
		color: #fad204;
		text-shadow:
			0 -2px 0 #120a5e,
			0 2px 0 #120a5e,
			-2px 0 0 #120a5e,
			2px 0 0 #120a5e,
			-1.5px -1.5px 0 #120a5e,
			1.5px -1.5px 0 #120a5e,
			-1.5px 1.5px 0 #120a5e,
			1.5px 1.5px 0 #120a5e,
			0 3.56px 12.458px rgba(14, 2, 68, 0.7);
	}
	.buy-desc {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		overflow: hidden;
		font-family: GatesBar, GatesBody, sans-serif;
		text-align: center;
	}
	.action-label {
		position: relative;
		font: 400 15.975px/16.22px GatesCartoon, system-ui;
		letter-spacing: 1.1354px;
		text-transform: uppercase;
		white-space: nowrap;
		color: #eef6ff;
		text-shadow:
			0 -1.5px 0 #0b0a63,
			0 1.5px 0 #0b0a63,
			-1.5px 0 0 #0b0a63,
			1.5px 0 0 #0b0a63,
			-1px -1px 0 #0b0a63,
			1px -1px 0 #0b0a63,
			-1px 1px 0 #0b0a63,
			1px 1px 0 #0b0a63,
			0 1.775px 3.55px rgba(2, 2, 88, 0.38);
	}

	/* Feature cards (Extra chance / Feature spin). */
	.feature-card {
		/* Half the 4-card bonus row (BUY_FEATURE_WIDTH); the design's 525px predates Extreme. */
		width: 704px;
		height: 166px;
		background: linear-gradient(180deg, #1082f3 5.422%, #5774e3 55.12%, #d36a9f 104.82%);
	}
	.feature-glow {
		left: -9px;
		top: -63px;
		width: 285px;
		height: 285px;
	}
	.feature-shade {
		position: absolute;
		top: 0;
		right: 0;
		width: 393px;
		height: 165px;
		background: linear-gradient(to left, #0e2340 55.357%, rgba(0, 0, 0, 0) 87.572%);
	}
	[data-mode='CHANCE'] .feature-art {
		left: 17px;
		top: -10px;
		width: 189px;
		height: 142px;
	}
	[data-mode='FEATURE'] .feature-art {
		left: 25px;
		top: -1px;
		width: 195px;
		height: 130px;
	}
	.feature-copy {
		position: absolute;
		top: 21px;
		right: 27px;
		width: 228px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 5px;
	}
	.feature-copy .buy-desc {
		-webkit-line-clamp: 3;
		font-size: 11px;
		font-weight: 600;
		line-height: 1.21;
		letter-spacing: 0.33px;
		color: #d7f0ff;
	}
	.feature-bar {
		position: absolute;
		left: 25px;
		right: 25px;
		top: 109px;
		height: 44px;
		display: flex;
		border-radius: 63px;
		background: rgba(0, 0, 0, 0.2);
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
	}
	.feature-price {
		flex: 1;
		min-width: 0;
		padding: 0 14px;
		font: 700 30px/44px GatesBar, GatesBody, sans-serif;
		color: #fff;
		text-align: center;
	}
	.feature-action {
		flex: 0 0 269px;
		display: grid;
		place-items: center;
		border-radius: 63px;
		background: #fff;
	}
	.feature-card:hover:not(:disabled) .feature-action {
		background: #eaf5ff;
	}

	/* Bonus cards (Normal / Super / Mystery / Mystery Extreme). */
	.bonus-card {
		width: 346px;
		height: 326px;
		background: #0d223f;
	}
	[data-mode='BONUS'] .bonus-art {
		left: -4px;
		top: -1px;
		width: 401px;
		height: 226px;
	}
	[data-mode='SUPER'] .bonus-art {
		left: -15px;
		top: -22px;
		width: 375px;
		height: 281px;
	}
	[data-mode='MYSTERY'] .bonus-art,
	[data-mode='MYSTERY_EXTREME'] .bonus-art {
		left: -58px;
		top: -35px;
		width: 471px;
		height: 265px;
	}
	[data-mode='MYSTERY_EXTREME'] .bonus-art {
		filter: hue-rotate(185deg) saturate(1.15);
	}
	[data-mode='MYSTERY_EXTREME'] .buy-title {
		color: #a9f6ff;
	}
	/* Its copy carries the payout disclosure: never clip it. */
	.bonus-copy [data-mode='MYSTERY_EXTREME'] .buy-desc,
	[data-mode='MYSTERY_EXTREME'] .bonus-copy .buy-desc {
		-webkit-line-clamp: 6;
		font-size: 11px;
	}
	.bonus-shade {
		position: absolute;
		left: -1px;
		top: 42px;
		width: 346px;
		height: 284px;
		background: linear-gradient(180deg, rgba(10, 6, 15, 0) 5.478%, #0d223f 62.428%);
	}
	.bonus-copy {
		position: absolute;
		inset: 0 0 11px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
	}
	.bonus-copy .buy-desc {
		-webkit-line-clamp: 3;
		width: 296px;
		min-height: 34px;
		margin-top: 5px;
		font-size: 12px;
		font-weight: 700;
		line-height: 1.21;
		letter-spacing: 0.36px;
		color: #adadad;
	}
	.bonus-price {
		width: 296px;
		margin-top: 5px;
		font: 400 30px/45px GatesCartoon, system-ui;
		letter-spacing: 0.9px;
		color: #fff;
		text-align: center;
	}
	.bonus-action {
		position: relative;
		display: grid;
		place-items: center;
		flex: none;
		width: 288px;
		height: 51.564px;
		box-sizing: border-box;
		border: 0.905px solid #000;
		border-radius: 28.044px;
		background: #021d42;
	}
	.bonus-rim {
		left: 3.8px;
		top: 1.85px;
		width: 278.557px;
		height: 46.064px;
		border-radius: 23.52px;
	}
	.bonus-face {
		left: 16.6px;
		top: 6.58px;
		width: 252.973px;
		height: 36.594px;
		box-sizing: border-box;
		border: 1.809px solid #000;
		border-radius: 19.902px;
		box-shadow: 0 0 1.809px #fd6404;
	}
	.bonus-card:hover:not(:disabled) .bonus-face {
		filter: brightness(1.08);
	}

	/* Bet stepper. */
	.buy-stepper {
		flex: none;
		box-sizing: border-box;
		width: 228px;
		height: 64px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 24px;
		border: 0.5px solid rgba(255, 255, 255, 0.94);
		border-radius: 11px;
		background: rgba(0, 0, 0, 0.6);
	}
	.stepper-arrow {
		all: unset;
		display: grid;
		place-items: center;
		width: 34px;
		height: 44px;
		cursor: pointer;
	}
	.stepper-arrow img {
		width: 34px;
		height: 19px;
	}
	.stepper-arrow.down img {
		transform: rotate(180deg);
	}
	.stepper-arrow:disabled {
		cursor: not-allowed;
		opacity: 0.35;
	}
	.stepper-arrow:focus-visible {
		outline: 2px solid #ffd500;
		outline-offset: 2px;
		border-radius: 6px;
	}
	.stepper-value {
		width: 69px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}
	.stepper-label {
		font: 700 10px/15px GatesBar, GatesBody, sans-serif;
		letter-spacing: 2px;
		text-transform: uppercase;
		color: #fff;
	}
	.stepper-value strong {
		width: 100%;
		font: 400 24px/32px GatesCartoon, system-ui;
		color: rgba(255, 255, 255, 0.94);
		text-align: center;
	}
</style>
