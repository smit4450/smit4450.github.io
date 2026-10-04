import type { SpriteName } from '../lib/sprites.ts';

export interface App {
	name: string;
	url: string;
	sprite: SpriteName;
	/** Fantasy flavor shown above the name. */
	title: string;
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
		title: 'The Scrying Orb',
		description: 'Stream movies and TV shows from the home library.',
		probe: { fetch: '/System/Ping' },
	},
	{
		name: 'Immich',
		url: 'https://immich.harrisonsmith.me',
		sprite: 'chest',
		title: 'The Memory Vault',
		description: 'Browse and search the family photo and video collection.',
		probe: { image: '/favicon-32.png' },
	},
	{
		name: 'Seerr',
		url: 'https://seerr.harrisonsmith.me',
		sprite: 'well',
		title: 'The Wishing Well',
		description: "Request movies and shows you'd like added to Jellyfin.",
		probe: { image: '/apple-touch-icon.png' },
	},
	{
		name: 'Audiobookshelf',
		url: 'https://audiobookshelf.harrisonsmith.me',
		sprite: 'lute',
		title: "The Bard's Corner",
		description: 'Listen to audiobooks, with your place saved across devices.',
		probe: { image: '/favicon.ico' },
	},
	{
		name: 'Yamtrack',
		url: 'https://yamtrack.harrisonsmith.me',
		sprite: 'questlog',
		title: 'The Quest Log',
		description: "Keep track of the shows, movies, games, and books you're working through.",
		probe: { image: '/static/favicon/favicon-32x32.png' },
	},
];
