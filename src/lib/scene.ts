import { PALETTE, PixelCanvas, seededRandom, type Sprite } from './pixels.ts';

// The landing-page landscape, generated at build time. Every color is a CSS
// variable (--s-*) so the same pixels re-color for day and night.

export const SCENE_W = 200;
export const SCENE_H = 80;

export const SCENE_COLORS = {
	day: {
		sky1: '#2f7fd0',
		sky2: '#4a9be0',
		sky3: '#6fb5e8',
		sky4: '#9ccdee',
		sky5: '#d4ecf2',
		halo: '#fff3b8',
		sun: '#fee761',
		sunLit: '#ffffff',
		cloud: '#ffffff',
		cloudShade: '#c0cbdc',
		bird: '#262b44',
		mtn: '#6a7aa0',
		mtnLit: '#8b9bb4',
		snow: '#dfe7f0',
		snowLit: '#ffffff',
		hill: '#3e8948',
		hillLit: '#63c74d',
		pine: '#265c42',
		pineLit: '#3e8948',
		trunk: '#733e39',
		stone: '#c0cbdc',
		stoneDark: '#8b9bb4',
		stoneLit: '#ffffff',
		roof: '#a22633',
		roofLit: '#e43b44',
		window: '#262b44',
		gate: '#3e2731',
		flag: '#e43b44',
		ground: '#63c74d',
		groundLit: '#a5e06e',
		groundDark: '#3e8948',
		path: '#e4a672',
		pathDark: '#b86f50',
		tent: '#b86f50',
		tentLit: '#e4a672',
		tentDoor: '#3e2731',
		glow: '#8fd25a',
		leaf: '#3e8948',
		leafLit: '#63c74d',
		leafDark: '#265c42',
		flowerA: '#e43b44',
		flowerB: '#fee761',
		flowerC: '#ffffff',
	},
	night: {
		sky1: '#181425',
		sky2: '#1e1a32',
		sky3: '#262b44',
		sky4: '#3a4466',
		sky5: '#68386c',
		halo: '#3a4466',
		sun: '#fee761',
		sunLit: '#ffffff',
		cloud: '#ffffff',
		cloudShade: '#c0cbdc',
		bird: '#262b44',
		mtn: '#2d2645',
		mtnLit: '#463b66',
		snow: '#8b9bb4',
		snowLit: '#c0cbdc',
		hill: '#193c3e',
		hillLit: '#265c42',
		pine: '#10282a',
		pineLit: '#193c3e',
		trunk: '#3e2731',
		stone: '#3a4466',
		stoneDark: '#262b44',
		stoneLit: '#5a6988',
		roof: '#4a1e2c',
		roofLit: '#733e39',
		window: '#feae34',
		gate: '#181425',
		flag: '#a22633',
		ground: '#265c42',
		groundLit: '#3e8948',
		groundDark: '#193c3e',
		path: '#733e39',
		pathDark: '#3e2731',
		tent: '#3e2731',
		tentLit: '#733e39',
		tentDoor: '#feae34',
		glow: '#3e8948',
		leaf: '#193c3e',
		leafLit: '#265c42',
		leafDark: '#10282a',
		flowerA: '#b55088',
		flowerB: '#c28569',
		flowerC: '#8b9bb4',
	},
} as const;

export type SceneColor = keyof typeof SCENE_COLORS.day;
export type SceneTheme = keyof typeof SCENE_COLORS;

const v = (key: SceneColor) => `var(--s-${key})`;

export interface SceneLayer {
	canvas: PixelCanvas;
	className?: string;
	style?: string;
}

const W = SCENE_W;
const H = SCENE_H;

const fire: Sprite[] = [
	{
		rows: [
			'...y...',
			'..yo...',
			'..oyo..',
			'.oyYo.o',
			'.oYYyo.',
			'roYyYor',
			'.BDBDB.',
		],
	},
	{
		rows: [
			'....y..',
			'...oy..',
			'..oyo..',
			'o.oYyo.',
			'.oyYYo.',
			'roYyYor',
			'.BDBDB.',
		],
	},
];

/** Union of overlapping circles with a flat bottom, e.g. a cloud or treetop. */
function blob(
	c: PixelCanvas,
	circles: [number, number, number][],
	bottom: number,
	fill: string,
	shade: string
) {
	const top = Math.floor(Math.min(...circles.map(([, y, r]) => y - r)));
	for (let y = top; y <= bottom; y++) {
		let x0 = Infinity;
		let x1 = -Infinity;
		for (const [cx, cy, r] of circles) {
			const dy = y + 0.5 - cy;
			if (Math.abs(dy) > r) continue;
			const half = Math.sqrt(r * r - dy * dy);
			x0 = Math.min(x0, Math.round(cx - half));
			x1 = Math.max(x1, Math.round(cx + half));
		}
		if (x1 > x0) c.rect(x0, y, x1 - x0, 1, y === bottom ? shade : fill);
	}
}

function cone(c: PixelCanvas, cx: number, apex: number, base: number, half: number) {
	for (let y = apex; y <= base; y++) {
		const w = Math.round(((y - apex) / (base - apex)) * half);
		c.rect(cx - w, y, w + 1, 1, v('roof'));
		c.rect(cx + 1, y, w, 1, v('roofLit'));
	}
}

function block(c: PixelCanvas, x: number, y: number, w: number, h: number) {
	c.rect(x, y, w, h, v('stone'));
	c.rect(x, y, 1, h, v('stoneDark'));
	c.rect(x + w - 2, y, 2, h, v('stoneLit'));
}

function crenels(c: PixelCanvas, x: number, y: number, w: number) {
	for (let i = 0; i < w; i += 3) c.rect(x + i, y - 2, 2, 2, v('stone'));
}

export function buildScene(): SceneLayer[] {
	const rand = seededRandom(1312);
	const layers: SceneLayer[] = [];
	const layer = (className?: string, style?: string) => {
		const canvas = new PixelCanvas(W, H);
		layers.push({ canvas, className, style });
		return canvas;
	};

	// Sky: flat bands with a three-row dither between each pair.
	const sky = layer();
	const bands: [number, SceneColor][] = [
		[0, 'sky1'],
		[14, 'sky2'],
		[26, 'sky3'],
		[36, 'sky4'],
		[45, 'sky5'],
	];
	bands.forEach(([y0, key], i) => {
		const y1 = bands[i + 1]?.[0] ?? H;
		sky.rect(0, y0, W, y1 - y0, v(key));
		if (i === 0) return;
		const upper = v(bands[i - 1][1]);
		for (let x = 0; x < W; x++) {
			if (x % 4 === 0) sky.px(x, y0 - 2, v(key));
			if ((x + y0) % 2 === 0) sky.px(x, y0 - 1, v(key));
			if (x % 4 === 2) sky.px(x, y0, upper);
		}
	});

	// Stars, split into three groups that twinkle out of phase.
	const starGroups = [0, 1, 2].map((i) => layer(`only-night twinkle twinkle-${i}`));
	for (let i = 0; i < 60; i++) {
		const x = Math.floor(rand() * W);
		const y = Math.floor(rand() * 42);
		if (Math.hypot(x - 164, y - 12) < 13) continue;
		const g = starGroups[i % 3];
		const bright = rand() < 0.25;
		g.px(x, y, bright ? PALETTE.w : PALETTE.l);
		if (bright && i % 4 === 0) {
			g.px(x - 1, y, PALETTE.g);
			g.px(x + 1, y, PALETTE.g);
			g.px(x, y - 1, PALETTE.g);
			g.px(x, y + 1, PALETTE.g);
		}
	}

	// Moon with a dithered halo, or the sun by day.
	const moon = layer('only-night');
	const sun = layer('only-day');
	for (let y = 0; y < 26; y++) {
		for (let x = 150; x < 178; x++) {
			const d = Math.hypot(x + 0.5 - 164, y + 0.5 - 12);
			if (d < 10.5 && d > 6 && (x + y) % 2 === 0) moon.px(x, y, v('halo'));
			if (d < 12 && d > 7 && (x + y) % 2 === 0) sun.px(x, y, v('halo'));
		}
	}
	moon.circle(164, 12, 6.5, PALETTE.p);
	moon.rect(160, 9, 2, 2, PALETTE.t);
	moon.rect(165, 14, 3, 2, PALETTE.t);
	moon.px(166, 8, PALETTE.t);
	moon.px(161, 15, PALETTE.t);
	sun.circle(164, 12, 7.5, v('sun'));
	sun.rect(160, 7, 3, 2, v('sunLit'));
	sun.px(159, 9, v('sunLit'));

	// Drifting clouds and a pair of birds by day.
	const clouds = layer('only-day drift');
	blob(clouds, [[24, 16, 4], [30, 13, 5.5], [37, 16, 4]], 18, v('cloud'), v('cloudShade'));
	blob(clouds, [[96, 24, 3], [101, 21, 4.5], [107, 23, 3.5]], 25, v('cloud'), v('cloudShade'));
	blob(clouds, [[126, 9, 2.5], [130, 7, 3.5], [135, 9, 2.5]], 10, v('cloud'), v('cloudShade'));
	const birds = layer('only-day');
	for (const [bx, by] of [
		[64, 20],
		[71, 17],
	]) {
		birds.px(bx, by, v('bird'));
		birds.px(bx + 1, by + 1, v('bird'));
		birds.px(bx + 2, by, v('bird'));
		birds.px(bx + 3, by + 1, v('bird'));
		birds.px(bx + 4, by, v('bird'));
	}

	// Far mountains: overlapping triangles, lit on their right faces.
	const mountains = layer();
	const peaks = [
		{ x: -6, y: 36, s: 0.9 },
		{ x: 20, y: 27, s: 0.75 },
		{ x: 48, y: 35, s: 0.95 },
		{ x: 76, y: 29, s: 0.8 },
		{ x: 104, y: 38, s: 1 },
		{ x: 128, y: 33, s: 0.9 },
		{ x: 178, y: 30, s: 0.8 },
		{ x: 204, y: 36, s: 0.9 },
	];
	for (let x = 0; x < W; x++) {
		let best = peaks[0];
		let h = Infinity;
		for (const p of peaks) {
			const ph = p.y + Math.abs(x - p.x) * p.s;
			if (ph < h) [h, best] = [ph, p];
		}
		h = Math.round(h + (rand() < 0.15 ? 1 : 0));
		const lit = x >= best.x;
		mountains.rect(x, h, 1, H - h, v(lit ? 'mtnLit' : 'mtn'));
		const snowLine = best.y + 4 + Math.round(rand() * 2);
		if (h < snowLine) mountains.rect(x, h, 1, snowLine - h, v(lit ? 'snowLit' : 'snow'));
	}

	// Rolling hills, raised under the castle.
	const castleX = 136;
	const hillAt = (x: number) =>
		Math.round(
			58 +
				2.5 * Math.sin(x * 0.045 + 1) +
				1.5 * Math.sin(x * 0.11 + 2) -
				7 * Math.exp(-(((x - castleX) / 20) ** 2))
		);
	const hills = layer();
	for (let x = 0; x < W; x++) {
		const h = hillAt(x);
		hills.rect(x, h, 1, H - h, v('hill'));
		hills.px(x, h, v('hillLit'));
	}

	// A pine forest along the hills, leaving room for the castle.
	const pines = layer();
	const pineXs: number[] = [];
	for (let x = 2; x < W; x += 3 + Math.floor(rand() * 4)) {
		if (x > castleX - 26 && x < castleX + 26) continue;
		pineXs.push(x);
	}
	for (const x of pineXs) {
		const base = hillAt(x) + 2;
		const height = 8 + Math.floor(rand() * 7);
		const top = base - height;
		for (let y = top; y < base - 1; y++) {
			const i = y - top;
			const half = Math.floor((i + 1) / 2.4) - (i > 2 && i % 3 === 0 ? 1 : 0);
			pines.rect(x - half, y, half * 2 + 1, 1, v('pine'));
			pines.rect(x + 1, y, half, 1, v('pineLit'));
		}
		pines.rect(x, base - 1, 1, 2, v('trunk'));
	}

	// The castle: towers, curtain wall, keep, and a flag on the spire.
	const castle = layer();
	const cb = hillAt(castleX) + 1;
	const cx = castleX;
	block(castle, cx - 17, cb - 11, 35, 15);
	crenels(castle, cx - 17, cb - 11, 35);
	block(castle, cx - 8, cb - 19, 17, 10);
	crenels(castle, cx - 8, cb - 19, 17);
	block(castle, cx - 20, cb - 22, 7, 26);
	block(castle, cx + 14, cb - 22, 7, 26);
	block(castle, cx - 3, cb - 29, 7, 12);
	cone(castle, cx - 17, cb - 32, cb - 22, 4);
	cone(castle, cx + 17, cb - 32, cb - 22, 4);
	cone(castle, cx, cb - 40, cb - 29, 4);
	castle.rect(cx - 3, cb - 5, 7, 9, v('gate'));
	castle.rect(cx - 2, cb - 6, 5, 1, v('gate'));
	const windows = layer();
	for (const [wx, wy, ww, wh] of [
		[cx - 17, cb - 18, 1, 3],
		[cx + 17, cb - 18, 1, 3],
		[cx - 17, cb - 11, 1, 2],
		[cx + 17, cb - 11, 1, 2],
		[cx, cb - 26, 1, 3],
		[cx - 5, cb - 15, 2, 2],
		[cx + 4, cb - 15, 2, 2],
		[cx - 12, cb - 7, 1, 2],
		[cx + 12, cb - 7, 1, 2],
	]) {
		windows.rect(wx, wy, ww, wh, v('window'));
	}
	castle.rect(cx, cb - 46, 1, 6, PALETTE.g);
	const flagA = layer('flag-a');
	flagA.rect(cx + 1, cb - 46, 4, 1, v('flag'));
	flagA.rect(cx + 1, cb - 45, 5, 1, v('flag'));
	flagA.rect(cx + 1, cb - 44, 3, 1, v('flag'));
	const flagB = layer('flag-b');
	flagB.rect(cx + 1, cb - 46, 5, 1, v('flag'));
	flagB.rect(cx + 1, cb - 45, 4, 1, v('flag'));
	flagB.rect(cx + 1, cb - 44, 5, 1, v('flag'));

	// Near meadow, with a dirt path winding up to the gate.
	const groundAt = (x: number) => Math.round(67 + 1.2 * Math.sin(x * 0.07) + 0.8 * Math.sin(x * 0.19 + 1));
	const ground = layer();
	for (let x = 0; x < W; x++) {
		const h = groundAt(x);
		ground.rect(x, h, 1, H - h, v('ground'));
		ground.px(x, h, v('groundLit'));
		if (rand() < 0.3) ground.px(x, h - 1, v('groundLit'));
	}
	for (let i = 0; i < 90; i++) {
		const x = Math.floor(rand() * W);
		const y = groundAt(x) + 2 + Math.floor(rand() * (H - groundAt(x)));
		ground.rect(x, y, 2, 1, v('groundDark'));
	}
	const path = layer();
	for (let y = cb + 4; y < H; y++) {
		const t = (y - cb - 4) / (H - cb - 5);
		const center = cx + (92 - cx) * t * t + 6 * Math.sin(t * Math.PI);
		const w = 3 + Math.round(t * 9);
		const x0 = Math.round(center - w / 2);
		path.rect(x0, y, w, 1, v('path'));
		path.px(x0, y, v('pathDark'));
		path.px(x0 + w - 1, y, v('pathDark'));
	}

	// A traveler's camp: tent, campfire, and its glow after dark.
	const glow = layer('only-night');
	for (let y = 60; y < H; y++) {
		for (let x = 44; x < 84; x++) {
			const d = Math.hypot((x - 64) / 1.8, y - 72);
			const dither = d < 3.5 || (x + y) % 2 === 0;
			if (d < 6 && dither && y > groundAt(x)) glow.px(x, y, v('glow'));
		}
	}
	const tent = layer();
	for (let y = 0; y <= 9; y++) {
		tent.rect(47 - y, 61 + y, y + 1, 1, v('tent'));
		tent.rect(48, 61 + y, y, 1, v('tentLit'));
	}
	for (let y = 0; y < 5; y++) tent.rect(47 - Math.floor(y / 2), 66 + y, 1 + Math.floor(y / 2) * 2, 1, v('tentDoor'));
	fire.forEach((frame, i) => layer(`fire fire-${i}`).sprite(frame, 61, 66));

	// Foreground trees framing the scene.
	const trees = layer();
	for (const [tx, r] of [
		[9, 8],
		[190, 9],
		[176, 5.5],
	] as const) {
		const base = groundAt(tx) + 3;
		trees.rect(tx - 1, base - 8, 3, 9, v('trunk'));
		blob(trees, [[tx, base - 9 - r * 0.6, r]], Math.round(base - 8), v('leaf'), v('leafDark'));
		trees.circle(tx + r * 0.3, base - 10 - r * 0.8, r * 0.55, v('leafLit'));
	}

	// Meadow flowers.
	const flowers = layer();
	const flowerColors: SceneColor[] = ['flowerA', 'flowerB', 'flowerC'];
	for (let i = 0; i < 40; i++) {
		const x = Math.floor(rand() * W);
		if (x > 40 && x < 86) continue;
		const y = groundAt(x) + 2 + Math.floor(rand() * (H - groundAt(x) - 3));
		flowers.px(x, y, v(flowerColors[i % 3]));
		flowers.px(x, y + 1, v('groundDark'));
	}

	// Fireflies, each on its own looping path.
	for (let i = 0; i < 12; i++) {
		const x = 6 + Math.floor(rand() * (W - 12));
		const y = 46 + Math.floor(rand() * 26);
		layer('only-night firefly', `animation-delay:-${(rand() * 6).toFixed(2)}s`).px(x, y, PALETTE.y);
	}

	return layers;
}

/** Standalone SVG with colors resolved for one theme (for favicons, OG images, previews). */
export function sceneSvg(theme: SceneTheme, attrs = ''): string {
	const colors: Record<string, string> = SCENE_COLORS[theme];
	const hidden = theme === 'day' ? 'only-night' : 'only-day';
	const body = buildScene()
		.filter(({ className }) => !className?.split(' ').some((c) => c === hidden || c === 'fire-1' || c === 'flag-b'))
		.flatMap(({ canvas }) => canvas.paths())
		.map(({ fill, d }) => {
			const resolved = fill.replace(/var\(--s-(\w+)\)/, (_, key) => colors[key]);
			return `<path fill="${resolved}" d="${d}"/>`;
		})
		.join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" ${attrs}>${body}</svg>`;
}

/** CSS custom properties for both themes, keyed off <html data-theme>. */
export function sceneCss(): string {
	const vars = (theme: SceneTheme) =>
		Object.entries(SCENE_COLORS[theme])
			.map(([k, c]) => `--s-${k}:${c};`)
			.join('');
	return `:root{${vars('day')}}:root[data-theme="night"]{${vars('night')}}`;
}
