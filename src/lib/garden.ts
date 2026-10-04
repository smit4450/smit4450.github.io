import { PALETTE, PixelCanvas, seededRandom } from './pixels.ts';

// A repeating strip of grass, flowers, and soil for the footer. Colors come
// from the scene variables (see scene.ts) so it follows the day/night theme.

export const GARDEN_W = 96;
export const GARDEN_H = 16;

export function buildGardenTile(): PixelCanvas {
	const rand = seededRandom(2026);
	const c = new PixelCanvas(GARDEN_W, GARDEN_H);
	const turf = 10;

	c.rect(0, turf, GARDEN_W, 3, 'var(--s-ground)');
	c.rect(0, turf, GARDEN_W, 1, 'var(--s-groundLit)');
	c.rect(0, turf + 3, GARDEN_W, GARDEN_H - turf - 3, 'var(--soil)');
	for (let x = 0; x < GARDEN_W; x++) {
		if (rand() < 0.3) c.px(x, turf + 2, 'var(--s-groundDark)');
		if (rand() < 0.2) c.rect(x, turf + 4 + Math.floor(rand() * 2), 2, 1, 'var(--soil-dark)');
	}

	for (let x = 0; x < GARDEN_W; x++) {
		if (rand() > 0.6) continue;
		const h = 1 + Math.floor(rand() * 3);
		c.rect(x, turf - h, 1, h, rand() < 0.5 ? 'var(--s-groundLit)' : 'var(--s-ground)');
	}

	const petals = ['var(--s-flowerA)', 'var(--s-flowerB)', 'var(--s-flowerC)'];
	for (let i = 0; i < 6; i++) {
		const x = 6 + i * 16 + Math.floor(rand() * 6);
		const top = turf - 4 - Math.floor(rand() * 3);
		c.rect(x, top + 1, 1, turf - top - 1, 'var(--s-groundDark)');
		const petal = petals[i % 3];
		c.px(x, top - 1, petal);
		c.px(x - 1, top, petal);
		c.px(x + 1, top, petal);
		c.px(x, top + 1, petal);
		c.px(x, top, PALETTE.Y);
	}

	// A lone mushroom, because every garden needs one.
	const mx = 52;
	c.rect(mx, turf - 4, 4, 1, PALETTE.r);
	c.rect(mx - 1, turf - 3, 6, 1, PALETTE.r);
	c.px(mx + 1, turf - 4, PALETTE.w);
	c.px(mx + 3, turf - 3, PALETTE.w);
	c.rect(mx + 1, turf - 2, 2, 2, PALETTE.p);

	return c;
}
