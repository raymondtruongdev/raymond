import { getCollection } from 'astro:content';

// Các mục viết bài. Khóa vừa là tên collection vừa là đường dẫn: /blog/, /tool/
export const sections = { blog: 'Blog', tool: 'Tool' } as const;
export type Section = keyof typeof sections;

export const getPosts = async (section: Section) =>
	(await getCollection(section)).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

// Tiếng Việt đếm theo tiếng, khoảng 200 tiếng một phút
export const readingMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

export const formatDate = (date: Date) =>
	date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
