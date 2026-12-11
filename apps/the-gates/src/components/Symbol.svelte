<script lang="ts">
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
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : name.replaceAll('_', ' ')}
	aria-hidden={decorative ? 'true' : undefined}
>
	<img class="tile" src={SYMBOL_ICONS[name]} alt="" draggable="false" />
</span>

<style>
	.symbol {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 5px 4px #0008);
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
