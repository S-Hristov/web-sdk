/** Pure renderer geometry. No DOM cells/reels or per-symbol layout reads. */
import { BOARD_WINDOW, BOARD_CELLS } from './figmaLayout.ts';
export function boardGeometry(width: number, height: number, mobile: boolean) {
	const field = mobile
		? { x: 7, y: 7, width: Math.max(1, width - 14), height: Math.max(1, height - 14) }
		: {
				x: width * BOARD_WINDOW.left,
				y: height * BOARD_WINDOW.top,
				width: width * BOARD_WINDOW.width,
				height: height * BOARD_WINDOW.height,
			};
	const border = mobile ? 3 : 0;
	// Desktop: the Figma card grid sits inset in the reel bed. Phones: fill the bed edge to edge.
	const grid = mobile
		? { x: field.x + border, y: field.y + border, width: field.width - border * 2, height: field.height - border * 2, gapX: 2, gapY: 2 }
		: {
				x: width * BOARD_CELLS.left,
				y: height * BOARD_CELLS.top,
				width: width * BOARD_CELLS.width,
				height: height * BOARD_CELLS.height,
				gapX: width * BOARD_CELLS.gapX,
				gapY: height * BOARD_CELLS.gapY,
			};
	const cellWidth = Math.max(1, (grid.width - grid.gapX * 5) / 6);
	const cellHeight = Math.max(1, (grid.height - grid.gapY * 4) / 5);
	return {
		field,
		border,
		cells: Array.from({ length: 30 }, (_, index) => ({
			x: grid.x + Math.floor(index / 5) * (cellWidth + grid.gapX),
			y: grid.y + (index % 5) * (cellHeight + grid.gapY),
			width: cellWidth,
			height: cellHeight,
			pitch: cellHeight + grid.gapY,
		})),
	};
}
