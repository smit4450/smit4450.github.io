// Tiny pixel-art toolkit. Sprites are written as rows of characters, one
// character per pixel, and rendered to SVG paths at build time.

// Endesga 32 (https://lospec.com/palette-list/endesga-32), keyed by one
// character each so sprites stay readable as text. "." is transparent.
export const PALETTE: Record<string, string> = {
	k: '#181425', // ink (outlines)
	n: '#262b44', // navy
	s: '#3a4466', // slate
	d: '#5a6988', // gray dark
	g: '#8b9bb4', // gray
	l: '#c0cbdc', // gray light
	w: '#ffffff', // white
	p: '#ead4aa', // parchment
	t: '#e4a672', // tan
	b: '#b86f50', // brown light
	B: '#733e39', // brown
	D: '#3e2731', // brown dark
	r: '#e43b44', // red
	R: '#a22633', // red dark
	o: '#f77622', // orange
	O: '#d77643', // copper
	u: '#be4a2f', // rust
	y: '#fee761', // yellow
	Y: '#feae34', // gold
	e: '#63c74d', // green light
	G: '#3e8948', // green
	E: '#265c42', // green dark
	T: '#193c3e', // teal dark
	c: '#2ce8f5', // cyan
	a: '#0099db', // blue
	A: '#124e89', // blue dark
	m: '#b55088', // magenta
	M: '#68386c', // purple
	i: '#f6757a', // pink
	f: '#e8b796', // skin light
	F: '#c28569', // skin
};

export interface Sprite {
	rows: string[];
	/** Overrides or extends PALETTE, e.g. to map a key to a CSS variable. */
	palette?: Record<string, string>;
}

export interface Rect {
	x: number;
	y: number;
	w: number;
	h: number;
}

/** Groups pixel rectangles by fill so a whole image becomes one path per color. */
export class PixelCanvas {
	readonly layers = new Map<string, Rect[]>();
	readonly width: number;
	readonly height: number;

	constructor(width: number, height: number) {
		this.width = width;
		this.height = height;
	}

	rect(x: number, y: number, w: number, h: number, fill: string) {
		if (w <= 0 || h <= 0) return;
		let rects = this.layers.get(fill);
		if (!rects) this.layers.set(fill, (rects = []));
		rects.push({ x, y, w, h });
	}

	px(x: number, y: number, fill: string) {
		this.rect(x, y, 1, 1, fill);
	}

	sprite(sprite: Sprite, ox = 0, oy = 0) {
		const palette = { ...PALETTE, ...sprite.palette };
		const width = sprite.rows[0].length;
		sprite.rows.forEach((row, y) => {
			if (row.length !== width) {
				throw new Error(`Sprite row ${y} is ${row.length} wide, expected ${width}: "${row}"`);
			}
			let x = 0;
			while (x < width) {
				const key = row[x];
				let run = 1;
				while (x + run < width && row[x + run] === key) run++;
				if (key !== '.') {
					const fill = palette[key];
					if (!fill) throw new Error(`Unknown palette key "${key}" in row ${y}: "${row}"`);
					this.rect(ox + x, oy + y, run, 1, fill);
				}
				x += run;
			}
		});
	}

	/** Filled pixel circle centered on (cx, cy). Half-pixel centers give even diameters. */
	circle(cx: number, cy: number, r: number, fill: string) {
		for (let y = Math.ceil(cy - r); y <= Math.floor(cy + r); y++) {
			const dy = y + 0.5 - cy;
			const half = Math.sqrt(Math.max(0, r * r - dy * dy));
			const x0 = Math.round(cx - half);
			const x1 = Math.round(cx + half);
			this.rect(x0, y, x1 - x0, 1, fill);
		}
	}

	paths(): { fill: string; d: string }[] {
		return [...this.layers].map(([fill, rects]) => ({
			fill,
			d: rects.map(({ x, y, w, h }) => `M${x} ${y}h${w}v${h}h${-w}z`).join(''),
		}));
	}

	toSvg(attrs = ''): string {
		const body = this.paths()
			.map(({ fill, d }) => `<path fill="${fill}" d="${d}"/>`)
			.join('');
		return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.width} ${this.height}" shape-rendering="crispEdges" ${attrs}>${body}</svg>`;
	}
}

export function spriteSize(sprite: Sprite) {
	return { width: sprite.rows[0].length, height: sprite.rows.length };
}

export function renderSprite(sprite: Sprite): PixelCanvas {
	const { width, height } = spriteSize(sprite);
	const canvas = new PixelCanvas(width, height);
	canvas.sprite(sprite);
	return canvas;
}

/** Deterministic PRNG so generated art is identical on every build. */
export function seededRandom(seed: number) {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
