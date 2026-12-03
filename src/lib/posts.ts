import { getCollection } from 'astro:content';

export const getPosts = async () =>
	(await getCollection('blog')).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

// Tiếng Việt đếm theo tiếng, khoảng 200 tiếng một phút
export const readingMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

export const formatDate = (date: Date) =>
	date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
