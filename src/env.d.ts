/// <reference types="astro/client" />
interface ImportMetaEnv {
	readonly TMDB_API_KEY: string;
	readonly IGDB_CLIENT_ID: string;
	readonly IGDB_CLIENT_SECRET: string;
	readonly GOOGLE_BOOKS_API_KEY: string;
}
interface ImportMeta {
	readonly env: ImportMetaEnv;
}
