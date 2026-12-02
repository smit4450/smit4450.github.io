import type { SpriteName } from '../lib/sprites.ts';

export interface App {
	name: string;
	url: string;
	sprite: SpriteName;
	description: string;
	/**
	 * How the apps page checks whether the app is reachable, relative to `url`:
	 * an image it serves (`image`), or an endpoint that allows cross-origin
	 * requests (`fetch`). If an app update moves the file, the lamp will show
	 * the app as unreachable even though it's up, so update the path here.
	 */
	probe: { image: string } | { fetch: string };
}

export const APPS: App[] = [
	{
		name: 'Jellyfin',
		url: 'https://jellyfin.harrisonsmith.me',
		sprite: 'orb',
		description: 'Stream movies and TV shows from the home library.',
		probe: { fetch: '/System/Ping' },
	},
	{
		name: 'Immich',
		url: 'https://immich.harrisonsmith.me',
		sprite: 'chest',
		description: 'Browse and search the family photo and video collection.',
		probe: { image: '/favicon-32.png' },
	},
	{
		name: 'Seerr',
		url: 'https://seerr.harrisonsmith.me',
		sprite: 'well',
		description: "Request movies and shows you'd like added to Jellyfin.",
		probe: { image: '/apple-touch-icon.png' },
	},
	{
		name: 'Audiobookshelf',
		url: 'https://audiobookshelf.harrisonsmith.me',
		sprite: 'lute',
		description: 'Listen to audiobooks, with your place saved across devices.',
		probe: { image: '/favicon.ico' },
	},
	{
		name: 'Yamtrack',
		url: 'https://yamtrack.harrisonsmith.me',
		sprite: 'questlog',
		description: "Keep track of the shows, movies, games, and books you're working through.",
		probe: { image: '/static/favicon/favicon-32x32.png' },
	},
	{
		name: 'Farklia',
		url: 'https://farklia.harrisonsmith.me',
		sprite: 'die',
		description:
			'A push-your-luck dice game by campfire light. Play friends on one device, or the computer.',
		probe: { image: '/apple-touch-icon.png' },
	},
	{
		name: 'Rummage',
		url: 'https://rummage.harrisonsmith.me',
		sprite: 'pouch',
		description:
			'Trade Magic: The Gathering cards with the playgroup. It finds fair swaps between your wants and theirs.',
		probe: { image: '/favicon.svg' },
	},
	{
		name: 'Strata',
		url: 'https://strata.harrisonsmith.me',
		sprite: 'trilobite',
		description:
			'My fossil collection, cataloged: every specimen numbered, photographed, identified, and labeled.',
		probe: { image: '/favicon.ico' },
	},
];
