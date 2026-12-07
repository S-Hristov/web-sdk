<script lang="ts">
	import {
		MASCOT_ENTRY_DELAY_MS,
		MASCOT_ENTRY_MS,
		mascotBox,
		mascotSource,
		type MascotClip,
	} from '../game/mascot';

	let {
		clip,
		layoutWidth,
		visible,
		reduced,
		warm = false,
	}: {
		clip: MascotClip;
		layoutWidth: number;
		visible: boolean;
		reduced: boolean;
		warm?: boolean;
	} = $props();
	const box = $derived(mascotBox(clip, layoutWidth));
	let video = $state<HTMLVideoElement>();
	// Downloads once the splash is up (`warm`, loader finished, network idle) so the cat is
	// decoded by the time the player enters; never during the loader itself.
	let src = $state('');
	// First frame decoded: never hop in as an empty box.
	let ready = $state(false);
	// The wait after `visible` has passed; Sefi arrives only once both are true.
	let due = $state(false);
	const arrived = $derived(visible && due && ready);

	$effect(() => {
		if ((visible || warm) && !src) src = mascotSource(navigator.userAgent, clip);
	});
	$effect(() => {
		if (!visible) {
			due = false;
			return;
		}
		const timer = setTimeout(() => (due = true), reduced ? 0 : MASCOT_ENTRY_DELAY_MS);
		return () => clearTimeout(timer);
	});
	$effect(() => {
		if (!video || !src) return;
		// Restart the loop on arrival so the hop lands on the calm opening pose.
		if (arrived && !reduced) {
			video.currentTime = 0;
			void video.play().catch(() => {});
		} else video.pause();
	});
</script>

{#if src}<video
		bind:this={video}
		class="mascot"
		class:arrived
		class:reduced
		{src}
		muted
		loop
		playsinline
		preload="auto"
		disablepictureinpicture
		disableremoteplayback
		aria-hidden="true"
		tabindex="-1"
		onloadeddata={() => (ready = true)}
		style={`left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;--mascot-entry:${MASCOT_ENTRY_MS}ms`}
	></video>{/if}

<style>
	.mascot {
		position: absolute;
		z-index: 0;
		/* No backdrop or poster: the alpha channel must show the temple through. */
		background: transparent;
		pointer-events: none;
		user-select: none;
		transform-origin: 50% 96%;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 220ms ease,
			visibility 0s linear 220ms;
	}
	.mascot.arrived {
		opacity: 1;
		visibility: visible;
		transition: none;
		animation: mascot-hop var(--mascot-entry) cubic-bezier(0.25, 0.8, 0.3, 1) both;
	}
	/* Pops up from behind the floor line, overshoots, squashes on landing, settles. */
	@keyframes mascot-hop {
		0% {
			opacity: 0;
			transform: translate(14%, 27%) scale(0.55, 0.45);
		}
		22% {
			opacity: 1;
		}
		48% {
			transform: translate(0, -10%) scale(0.96, 1.08);
		}
		68% {
			transform: translate(0, 0) scale(1.08, 0.9);
		}
		84% {
			transform: translate(0, -2%) scale(0.98, 1.03);
		}
		100% {
			opacity: 1;
			transform: none;
		}
	}
	.mascot.arrived.reduced {
		animation: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.mascot.arrived {
			animation: none;
		}
	}
</style>
