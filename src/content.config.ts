import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			status: z.enum(['Active', 'Completed', 'Paused', 'Planning']),
			tags: z.array(z.string()).default([]),
			techStack: z.array(z.string()).default([]),
			startDate: z.coerce.date(),
			endDate: z.coerce.date().optional(),
			githubUrl: z.string().url().optional(),
			demoUrl: z.string().url().optional(),
			heroImage: z.optional(image()),
			featured: z.boolean().default(false),
			tasks: z
				.array(
					z.object({
						title: z.string(),
						status: z.enum(['todo', 'in-progress', 'done']),
						priority: z.enum(['low', 'medium', 'high']).optional(),
					})
				)
				.default([]),
			milestones: z
				.array(
					z.object({
						title: z.string(),
						targetDate: z.coerce.date().optional(),
						completed: z.boolean().default(false),
					})
				)
				.default([]),
		}),
});

const projectUpdates = defineCollection({
	loader: glob({ base: './src/content/project-updates', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		projectId: z.string(),
		title: z.string(),
		date: z.coerce.date(),
		summary: z.string().optional(),
	}),
});

export const collections = { projects, projectUpdates };
