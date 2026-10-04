import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { getPosts } from '../lib/posts.ts';

export async function GET(context) {
	const posts = await getPosts();
	return rss({
		title: `${SITE_TITLE} · Journal`,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			categories: post.data.tags,
			link: `/journal/${post.id}/`,
		})),
	});
}
