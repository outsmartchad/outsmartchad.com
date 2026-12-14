import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '@/config/site';
import { toRssDate } from '@/utils/reading';

export async function GET(context: APIContext) {
  const posts = (await getCollection('writing', ({ data }) => !data.draft)).sort((a, b) =>
    b.data.date.localeCompare(a.data.date)
  );

  return rss({
    title: `${SITE.title} (${SITE.handle})`,
    description: SITE.tagline,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: toRssDate(post.data.date),
      description: post.data.summary,
      link: `/writing/${post.id}/`,
      categories: [post.data.category, ...post.data.tags],
    })),
    customData: '<language>en-us</language>',
  });
}
