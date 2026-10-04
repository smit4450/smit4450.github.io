import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
	loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.string()).default([]),
			heroImage: image().optional(),
			heroAlt: z.string().default(''),
			// Drafts show up in `npm run dev` but are left out of the built site.
			draft: z.boolean().default(false),
		}),
});

const link = z.object({ label: z.string(), url: z.url() });

// Things people can install and use. The Markdown body, if any, is shown on the card.
const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			/** What kind of thing it is, e.g. "Obsidian theme + plugin". */
			kind: z.string(),
			summary: z.string(),
			image: image(),
			imageAlt: z.string(),
			/** When it was released. Newest projects are listed first. */
			date: z.coerce.date(),
			/** The main button: wherever someone goes to start using it. */
			install: link,
			/** Extra buttons, e.g. source code. */
			links: z.array(link).default([]),
			/** A journal entry about it. Linked once that entry is published. */
			post: reference('posts').optional(),
			requires: z.string().optional(),
			license: z.string().optional(),
		}),
});

export const collections = { posts, projects };
