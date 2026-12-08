<script lang="ts">
	import { LOGO_ART } from '../game/logoArt';
</script>

<!-- Figma 11741:23455 logo_v2, the same flattened art the Pixi scene draws. -->
<div class="figma-logo" role="img" aria-label="The Gates" data-design-node="11741:23455">
	<img src={LOGO_ART.src} alt="" draggable="false" />
</div>

<style>
	.figma-logo {
		position: relative;
		width: 197.58px;
		height: 148px;
	}
	img {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
		pointer-events: none;
	}
</style>
