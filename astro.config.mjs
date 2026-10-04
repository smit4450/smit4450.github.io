// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://harrisonsmith.me',
	integrations: [mdx(), sitemap()],
	// Downloaded at build time and served from this site, not from Google.
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Pixelify Sans',
			cssVariable: '--font-pixel',
			weights: ['400 700'],
			subsets: ['latin'],
			fallbacks: ['monospace'],
		},
		{
			provider: fontProviders.google(),
			name: 'Alegreya',
			cssVariable: '--font-body',
			weights: [400, 700],
			styles: ['normal', 'italic'],
			subsets: ['latin'],
			fallbacks: ['Georgia', 'serif'],
		},
	],
	// Keep old links from the previous version of the site landing somewhere useful.
	redirects: {
		'/about': '/resume',
		'/blog': '/journal',
		'/projects': '/journal',
		'/media': '/',
	},
});
