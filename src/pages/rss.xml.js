import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

export async function GET(context) {
	const updates = (await getCollection('projectUpdates')).sort(
		(a, b) => b.data.date.valueOf() - a.data.date.valueOf()
	);
	return rss({
		title: `${SITE_TITLE} — Project Updates`,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: updates.map((u) => ({
			title: u.data.title,
			description: u.data.summary ?? '',
			pubDate: u.data.date,
			link: `/projects/${u.data.projectId}/`,
		})),
	});
}
