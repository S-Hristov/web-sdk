<script lang="ts">
	import { SCATTER_LABEL } from '../game/scatterIdentity';
	import { SYMBOL_ICONS } from '../game/art';
	import type { SymbolName } from '../game/contract';
	// Menus, paytable and dialogs show the designer's card-less symbol art (Figma 11792:23628).
	let {
		name,
		decorative = false,
		fit = false,
		paying = false,
	}: {
		name: SymbolName;
		decorative?: boolean;
		fit?: boolean;
		paying?: boolean;
	} = $props();
</script>

<span
	class="symbol"
	class:fit
	class:paying
	class:scatter={name === 'KEY'}
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : name === 'KEY' ? SCATTER_LABEL : name.replaceAll('_', ' ')}
	aria-hidden={decorative ? 'true' : undefined}
>
	<img class="tile" src={SYMBOL_ICONS[name]} alt="" draggable="false" />
	{#if name === 'KEY'}<span class="scatter-badge" aria-hidden="true">{SCATTER_LABEL}</span>{/if}
</span>

<style>
	.symbol {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 5px 4px #0008);
	}
	.scatter {
		container-type: inline-size;
	}
	.scatter .tile {
		transform: translateY(-7%) scale(0.86);
	}
	.scatter-badge {
		position: absolute;
		bottom: 1%;
		left: 0;
		width: 100%;
		box-sizing: border-box;
		border: 1px solid #7dffff;
		border-radius: 0.3em;
		background: #04172d;
		color: #fff;
		font:
			900 clamp(6px, 16cqw, 28px) / 1.15 Arial,
			sans-serif;
		text-align: center;
		white-space: nowrap;
		padding: 0.04em 0;
	}
	/* The designer's icons keep the board tile's 220x180 framing (art in the middle ~75%),
	   so the image overhangs its box to give the art the box's size. */
	.tile {
		position: absolute;
		inset: -12%;
		width: 124%;
		height: 124%;
		object-fit: contain;
	}
	.fit .tile {
		inset: -16%;
		width: 132%;
		height: 132%;
	}
	.paying .tile {
		animation: tile-pay 900ms ease-in-out infinite;
	}
	@keyframes tile-pay {
		50% {
			transform: scale(1.06);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.paying .tile {
			animation: none;
		}
	}
</style>
