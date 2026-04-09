import { z } from 'astro/zod';
import fs from 'node:fs';
import path from 'node:path';
import rawData from '../data/media.json';

// ─── Types ────────────────────────────────────────────────────────────────────

export type MediaStatus = 'completed' | 'current' | 'caught-up' | 'backlog';
export type ChallengeStatus = 'planned' | 'in-progress' | 'completed';
export type MediaType = 'book' | 'movie' | 'show' | 'game';

export interface Challenge {
	name: string;
	description?: string;
	status: ChallengeStatus;
	dateCompleted?: string | null;
}

export interface EnrichedEntry {
	title: string;
	status: MediaStatus;
	coverUrl: string | null;
	description: string | null;
	rating: number | null;
	notes: string | null;
	dateCompleted: string | null;
	challenges: Challenge[];
	// Type-specific optional fields
	author?: string;         // books
	platform?: string;       // games
	currentSeason?: number;  // shows
	currentEpisode?: number; // shows
}

export interface EnrichedMediaData {
	books: EnrichedEntry[];
	movies: EnrichedEntry[];
	shows: EnrichedEntry[];
	games: EnrichedEntry[];
}

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

const ChallengeSchema = z.object({
	name: z.string(),
	description: z.string().optional(),
	status: z.enum(['planned', 'in-progress', 'completed']),
	dateCompleted: z.string().nullable().optional(),
});

const BaseEntrySchema = z.object({
	title: z.string(),
	status: z.enum(['completed', 'current', 'backlog']),
	dateCompleted: z.string().nullable().optional(),
	rating: z.number().min(1).max(5).nullable().optional(),
	notes: z.string().nullable().optional(),
	challenges: z.array(ChallengeSchema).default([]),
});

const BookSchema = BaseEntrySchema.extend({
	author: z.string().optional(),
	isbn: z.string().optional(),
	openLibraryId: z.string().nullable().optional(),
});

const MovieSchema = BaseEntrySchema.extend({
	tmdbId: z.number().optional(),
	year: z.number().optional(),
});

const ShowSchema = BaseEntrySchema.extend({
	status: z.enum(['completed', 'current', 'caught-up', 'backlog']),
	tmdbId: z.number().optional(),
	currentSeason: z.number().optional(),
	currentEpisode: z.number().optional(),
});

const GameSchema = BaseEntrySchema.extend({
	igdbId: z.number().optional(),
	platform: z.string().optional(),
});

const MediaFileSchema = z.object({
	books: z.array(BookSchema).default([]),
	movies: z.array(MovieSchema).default([]),
	shows: z.array(ShowSchema).default([]),
	games: z.array(GameSchema).default([]),
});

// ─── API Fetch Helpers ────────────────────────────────────────────────────────


async function fetchWithFallback<T>(
	url: string,
	transform: (json: unknown) => T,
	fallback: T
): Promise<T> {
	try {
		const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
		if (!res.ok) return fallback;
		const json = await res.json();
		return transform(json);
	} catch {
		return fallback;
	}
}

interface ApiCoverData {
	coverUrl: string | null;
	description: string | null;
}

const NO_COVER: ApiCoverData = { coverUrl: null, description: null };

// ─── Book API (Google Books) ──────────────────────────────────────────────────
//
// Rate limits: 1,000 queries/day free (per project), ~1 req/sec.
// With ~283 books per build, this uses 28% of the daily quota per deploy.
// Books are fetched in batches of 8 with 1s delays to respect the 1 req/sec limit.
//
// zoom=0 is INVALID and causes Google to return "no image available" placeholder
// images. Valid zoom values are 1–5. We keep zoom=1 (the default) and append
// fife=w400 to request a larger render from Google's image serving infrastructure.
//
// For audiobook detection: printType=books doesn't filter audiobooks (they're
// categorized as books in the API). Instead we check the returned title for
// audiobook keywords and reject those results.

async function fetchBookCover(
	isbn: string | undefined,
	author: string | undefined,
	title: string,
	apiKey?: string
): Promise<ApiCoverData> {
	const query = isbn
		? `isbn:${isbn}`
		: `intitle:${encodeURIComponent(title)}${author ? `+inauthor:${encodeURIComponent(author.split(',')[0].trim())}` : ''}`;

	const keyParam = apiKey && apiKey !== 'undefined' ? `&key=${apiKey}` : '';
	// langRestrict=en: ensures English editions and English descriptions.
	// orderBy=relevance: best match first (default, but explicit for clarity).
	const url = `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=1&printType=books&langRestrict=en&fields=items(volumeInfo(title,imageLinks,description))${keyParam}`;

	try {
		const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
		if (!res.ok) {
			console.warn(`[books] HTTP ${res.status} for "${title}" (${isbn ?? 'no ISBN'})`);
			return NO_COVER;
		}
		const json = await res.json() as { items?: Array<{ volumeInfo?: { title?: string; imageLinks?: { thumbnail?: string }; description?: string } }> };

		if (!json.items?.length) {
			// If we searched by ISBN and got nothing, retry with title+author search.
			// Goodreads exports often use edition ISBNs that Google Books doesn't index,
			// but the book is findable by title. Passing undefined for isbn takes the
			// intitle: branch and cannot recurse again.
			if (isbn) {
				console.warn(`[books] No results for ISBN "${isbn}" ("${title}") — retrying with title search`);
				return fetchBookCover(undefined, author, title, apiKey);
			}
			console.warn(`[books] No results for "${title}" (no ISBN)`);
			return NO_COVER;
		}

		const info = json.items[0].volumeInfo;
		if (!info) return NO_COVER;

		// Reject audiobook editions that slip through printType=books
		const resultTitle = (info.title ?? '').toLowerCase();
		if (
			resultTitle.includes('audiobook') ||
			resultTitle.includes('unabridged') ||
			resultTitle.includes('audio cd') ||
			resultTitle.includes('audio edition')
		) {
			console.warn(`[books] Audiobook result rejected for "${title}" — got "${info.title}"`);
			return NO_COVER;
		}

		if (!info.imageLinks?.thumbnail) {
			console.warn(`[books] No cover image for "${title}" — result title: "${info.title}"`);
			return { coverUrl: null, description: info.description?.slice(0, 200) ?? null };
		}

		// fife=w300-h450: request portrait dimensions matching a book cover aspect
		// ratio. The thumbnail URL already includes printsec=frontcover so Google
		// serves the cover image when available.
		const coverUrl = info.imageLinks.thumbnail
			.replace('http://', 'https://')
			.replace('&edge=curl', '')
			.replace(/&zoom=\d/, '')
			+ '&fife=w300-h450';

		return {
			coverUrl,
			description: info.description ? info.description.slice(0, 200) : null,
		};
	} catch (err) {
		console.warn(`[books] Fetch error for "${title}": ${err}`);
		return NO_COVER;
	}
}

// ─── TMDB API (Movies & Shows) ────────────────────────────────────────────────

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w342';

async function fetchTmdbData(
	tmdbId: number | undefined,
	title: string,
	type: 'movie' | 'tv',
	year?: number,
	tmdbKey?: string
): Promise<ApiCoverData> {
	if (!tmdbKey || tmdbKey === 'undefined') return NO_COVER;

	const transform = (json: unknown): ApiCoverData => {
		const j = json as { poster_path?: string; overview?: string };
		return {
			coverUrl: j.poster_path ? `${TMDB_IMAGE_BASE}${j.poster_path}` : null,
			description: j.overview ? j.overview.slice(0, 200) : null,
		};
	};

	// Direct ID lookup is most reliable
	if (tmdbId) {
		return fetchWithFallback(
			`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${tmdbKey}`,
			transform,
			NO_COVER
		);
	}

	// Fall back to search
	const yearParam = year ? `&year=${year}` : '';
	return fetchWithFallback(
		`https://api.themoviedb.org/3/search/${type}?query=${encodeURIComponent(title)}&api_key=${tmdbKey}${yearParam}`,
		(json) => {
			const j = json as { results?: Array<{ poster_path?: string; overview?: string }> };
			const first = j.results?.[0];
			if (!first) return NO_COVER;
			return transform(first);
		},
		NO_COVER
	);
}

// ─── IGDB API (Games) ────────────────────────────────────────────────────────

async function fetchIgdbToken(clientId: string, clientSecret: string): Promise<string | null> {
	try {
		const res = await fetch(
			`https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
			{ method: 'POST', signal: AbortSignal.timeout(5000) }
		);
		if (!res.ok) return null;
		const json = await res.json() as { access_token?: string };
		return json.access_token ?? null;
	} catch {
		return null;
	}
}

async function igdbPost<T>(
	query: string,
	clientId: string,
	accessToken: string,
	transform: (json: unknown) => T,
	fallback: T
): Promise<T> {
	try {
		const res = await fetch('https://api.igdb.com/v4/games', {
			method: 'POST',
			headers: {
				'Client-ID': clientId,
				'Authorization': `Bearer ${accessToken}`,
				'Content-Type': 'text/plain',
			},
			body: query,
			signal: AbortSignal.timeout(5000),
		});
		if (!res.ok) return fallback;
		return transform(await res.json());
	} catch {
		return fallback;
	}
}

async function fetchIgdbData(
	igdbId: number | undefined,
	title: string,
	clientId: string,
	accessToken: string
): Promise<ApiCoverData> {
	const query = igdbId
		? `fields name,cover.url,summary; where id = ${igdbId};`
		: `search "${title.replace(/["\\/]/g, '')}"; fields name,cover.url,summary; limit 1;`;

	return igdbPost(
		query,
		clientId,
		accessToken,
		(json) => {
			const arr = json as Array<{ cover?: { url?: string }; summary?: string }>;
			const game = arr[0];
			if (!game) return NO_COVER;
			let coverUrl: string | null = null;
			if (game.cover?.url) {
				// IGDB returns protocol-relative thumbnail URLs; convert to full-size cover
				coverUrl = game.cover.url
					.replace('t_thumb', 't_cover_big')
					.replace(/^\/\//, 'https://');
			}
			return {
				coverUrl,
				description: game.summary ? game.summary.slice(0, 200) : null,
			};
		},
		NO_COVER
	);
}

// ─── Main Loader ──────────────────────────────────────────────────────────────

export async function loadMediaData(): Promise<EnrichedMediaData> {
	const data = MediaFileSchema.parse(rawData);

	const tmdbKey = import.meta.env.TMDB_API_KEY;
	const igdbClientId = import.meta.env.IGDB_CLIENT_ID;
	const igdbClientSecret = import.meta.env.IGDB_CLIENT_SECRET;
	const googleBooksKey = import.meta.env.GOOGLE_BOOKS_API_KEY;

	if (!tmdbKey || tmdbKey === 'undefined') {
		console.warn('[media] TMDB_API_KEY not set — movies/shows will render without metadata');
	}
	if (!igdbClientId || igdbClientId === 'undefined' || !igdbClientSecret || igdbClientSecret === 'undefined') {
		console.warn('[media] IGDB_CLIENT_ID or IGDB_CLIENT_SECRET not set — games will render without metadata');
	}
	if (!googleBooksKey || googleBooksKey === 'undefined') {
		console.warn('[media] GOOGLE_BOOKS_API_KEY not set — books will render without covers');
	}

	// Fetch IGDB access token (expires after ~60 days, refreshed each build)
	let igdbToken: string | null = null;
	if (igdbClientId && igdbClientId !== 'undefined' && igdbClientSecret && igdbClientSecret !== 'undefined') {
		igdbToken = await fetchIgdbToken(igdbClientId, igdbClientSecret);
		if (!igdbToken) {
			console.warn('[media] Failed to obtain IGDB access token');
		}
	}

	// Books — cache-first strategy.
	// Results are stored in src/data/media-cache.json (committed to repo).
	// Only books missing from the cache hit the Google Books API.
	// Adding a new book = 1 API call. Redeploying without changes = 0 API calls.
	// Limit is 100 req/min — uncached books are fetched in parallel batches of 90
	// with a 65s delay between batches (only relevant if >90 books are uncached).
	const cacheFile = path.join(process.cwd(), 'src/data/media-cache.json');
	const cache = JSON.parse(fs.readFileSync(cacheFile, 'utf-8')) as Record<string, ApiCoverData>;

	const uncached = data.books.filter((b) => !cache[b.title]);

	if (uncached.length > 0) {
		// Rate limit: 100 req/min. Send 10 at a time, pause 7s between batches
		// = ~86 req/min. Cold cache (283 books) takes ~3.5 min; thereafter only
		// new additions hit the API.
		console.log(`[books] Fetching ${uncached.length} uncached book(s) from Google Books API...`);
		for (let i = 0; i < uncached.length; i += 10) {
			const batch = uncached.slice(i, i + 10);
			await Promise.all(batch.map(async (b) => {
				const apiData = await fetchBookCover(b.isbn, b.author, b.title, googleBooksKey);
				// Only cache successful results — failures will be retried next build.
				if (apiData.coverUrl !== null || apiData.description !== null) {
					cache[b.title] = apiData;
				}
			}));
			if (i + 10 < uncached.length) {
				await new Promise((r) => setTimeout(r, 7000));
			}
		}
		fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2) + '\n');
		console.log(`[books] Cache updated — ${Object.keys(cache).length} book(s) cached.`);
	} else {
		console.log('[books] All books served from cache.');
	}

	const books: EnrichedEntry[] = data.books.map((b) => {
		const apiData = cache[b.title] ?? NO_COVER;
		return {
			title: b.title,
			status: b.status,
			coverUrl: apiData.coverUrl,
			description: apiData.description,
			rating: b.rating ?? null,
			notes: b.notes ?? null,
			dateCompleted: b.dateCompleted ?? null,
			challenges: b.challenges,
			author: b.author,
		};
	});

	// Movies + Shows — share TMDB key, fetch in parallel
	const [movies, shows] = await Promise.all([
		Promise.all(
			data.movies.map(async (m) => {
				const { coverUrl, description } = await fetchTmdbData(m.tmdbId, m.title, 'movie', m.year, tmdbKey);
				return {
					title: m.title,
					status: m.status,
					coverUrl,
					description,
					rating: m.rating ?? null,
					notes: m.notes ?? null,
					dateCompleted: m.dateCompleted ?? null,
					challenges: m.challenges,
				};
			})
		),
		Promise.all(
			data.shows.map(async (s) => {
				const { coverUrl, description } = await fetchTmdbData(s.tmdbId, s.title, 'tv', undefined, tmdbKey);
				return {
					title: s.title,
					status: s.status,
					coverUrl,
					description,
					rating: s.rating ?? null,
					notes: s.notes ?? null,
					dateCompleted: s.dateCompleted ?? null,
					challenges: s.challenges,
					currentSeason: s.currentSeason,
					currentEpisode: s.currentEpisode,
				};
			})
		),
	]);

	// Games — sequential (IGDB has no strict burst limit but sequential is polite)
	const games: EnrichedEntry[] = [];
	for (const g of data.games) {
		const { coverUrl, description } =
			igdbToken && igdbClientId
				? await fetchIgdbData(g.igdbId, g.title, igdbClientId, igdbToken)
				: NO_COVER;
		games.push({
			title: g.title,
			status: g.status,
			coverUrl,
			description,
			rating: g.rating ?? null,
			notes: g.notes ?? null,
			dateCompleted: g.dateCompleted ?? null,
			challenges: g.challenges,
			platform: g.platform,
		});
	}

	return { books, movies, shows, games };
}
