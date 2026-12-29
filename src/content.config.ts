import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Blog và Tool cùng cấu trúc: mỗi mục một thư mục trong src/content/
const posts = (dir: string) => defineCollection({
	loader: glob({
		pattern: '**/*.{md,mdx}',
		base: `./src/content/${dir}`,
		// Mỗi bài một thư mục `YYMMDD-HHMM-ten-bai/ten-bai.md`. Địa chỉ lấy theo tên thư mục, bỏ tiền tố thời gian.
		generateId: ({ entry }) => entry.split('/')[0].replace(/\.mdx?$/, '').replace(/^\d{6}-\d{4}-/, ''),
	}),
	schema: ({ image }) => z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		category: z.string().default('Chung'),
		// Ảnh bìa trong thư mục bài, tỉ lệ 16:10
		cover: image().optional(),
	}),
});

const docs = defineCollection({ loader: docsLoader(), schema: docsSchema() });

export const collections = { blog: posts('blog'), tool: posts('tool'), docs };
