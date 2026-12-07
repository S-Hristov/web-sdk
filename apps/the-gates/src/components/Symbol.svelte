<script lang="ts">
	import { SYMBOL_ICONS } from '../game/art';
	import type { SymbolName } from '../game/contract';
	// Menus, paytable and dialogs show the symbol art on its own, without the board tile's card.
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
	.tile {
		position: absolute;
		inset: 6%;
		width: 88%;
		height: 88%;
		object-fit: contain;
	}
	.fit .tile {
		inset: 0;
		width: 100%;
		height: 100%;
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
