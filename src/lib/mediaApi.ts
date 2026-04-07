import { z } from 'astro/zod';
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

// Process an array in parallel batches to avoid rate limits.
// batchSize: concurrent requests per batch; delayMs: pause between batches.
async function batchedMap<T, U>(
	items: T[],
	fn: (item: T) => Promise<U>,
	batchSize = 10,
	delayMs = 500
): Promise<U[]> {
	const results: U[] = [];
	for (let i = 0; i < items.length; i += batchSize) {
		const batch = items.slice(i, i + batchSize);
		const batchResults = await Promise.all(batch.map(fn));
		results.push(...batchResults);
		if (i + batchSize < items.length) {
			await new Promise((r) => setTimeout(r, delayMs));
		}
	}
	return results;
}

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

// ─── Book API (Open Library) ──────────────────────────────────────────────────

async function fetchBookCover(
	isbn: string | undefined,
	openLibraryId: string | undefined,
	title: string
): Promise<ApiCoverData> {
	// Try ISBN first — most reliable
	if (isbn) {
		const data = await fetchWithFallback(
			`https://openlibrary.org/search.json?isbn=${encodeURIComponent(isbn)}&fields=cover_i,first_sentence,description&limit=1`,
			(json) => {
				const j = json as { docs?: Array<{ cover_i?: number; first_sentence?: { value?: string } | string; description?: string }> };
				const doc = j.docs?.[0];
				if (!doc) return NO_COVER;
				const coverId = doc.cover_i;
				const coverUrl = coverId
					? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
					: null;
				const descRaw = doc.first_sentence;
				const description =
					typeof descRaw === 'string'
						? descRaw
						: typeof descRaw === 'object' && descRaw?.value
							? descRaw.value
							: (doc.description ?? null);
				return { coverUrl, description: description ? String(description).slice(0, 200) : null };
			},
			NO_COVER
		);
		if (data.coverUrl) return data;
	}

	// Try Open Library ID directly
	if (openLibraryId) {
		return {
			coverUrl: `https://covers.openlibrary.org/b/olid/${openLibraryId}-M.jpg`,
			description: null,
		};
	}

	// Fall back to title search
	return fetchWithFallback(
		`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&fields=cover_i,first_sentence&limit=1`,
		(json) => {
			const j = json as { docs?: Array<{ cover_i?: number; first_sentence?: { value?: string } | string }> };
			const doc = j.docs?.[0];
			if (!doc) return NO_COVER;
			const coverId = doc.cover_i;
			const coverUrl = coverId
				? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
				: null;
			const descRaw = doc.first_sentence;
			const description =
				typeof descRaw === 'string'
					? descRaw
					: typeof descRaw === 'object' && descRaw?.value
						? descRaw.value
						: null;
			return { coverUrl, description: description ? String(description).slice(0, 200) : null };
		},
		NO_COVER
	);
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

	if (!tmdbKey || tmdbKey === 'undefined') {
		console.warn('[media] TMDB_API_KEY not set — movies/shows will render without metadata');
	}
	if (!igdbClientId || igdbClientId === 'undefined' || !igdbClientSecret || igdbClientSecret === 'undefined') {
		console.warn('[media] IGDB_CLIENT_ID or IGDB_CLIENT_SECRET not set — games will render without metadata');
	}

	// Fetch IGDB access token (expires after ~60 days, refreshed each build)
	let igdbToken: string | null = null;
	if (igdbClientId && igdbClientId !== 'undefined' && igdbClientSecret && igdbClientSecret !== 'undefined') {
		igdbToken = await fetchIgdbToken(igdbClientId, igdbClientSecret);
		if (!igdbToken) {
			console.warn('[media] Failed to obtain IGDB access token');
		}
	}

	// Books — batched to respect Open Library's rate limit (100 req / 5 min)
	const books: EnrichedEntry[] = await batchedMap(
		data.books,
		async (b) => {
			const { coverUrl, description } = await fetchBookCover(b.isbn, b.openLibraryId ?? undefined, b.title);
			return {
				title: b.title,
				status: b.status,
				coverUrl,
				description,
				rating: b.rating ?? null,
				notes: b.notes ?? null,
				dateCompleted: b.dateCompleted ?? null,
				challenges: b.challenges,
				author: b.author,
			};
		},
		10,  // 10 concurrent requests per batch
		600  // 600ms between batches (~100 req / 60s, well under the limit)
	);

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
