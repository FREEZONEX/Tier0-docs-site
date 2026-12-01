import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				// Every page declares its applicable editions; shared pages list all three.
				editions: z.array(z.enum(['edge', 'cloud', 'enterprise'])).min(1),
			}),
		}),
	}),
};
