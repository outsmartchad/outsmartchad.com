import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '@/config/site';
import { WORKS } from '@/data/works';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('writing', ({ data }) => !data.draft)).sort((a, b) =>
    b.data.date.localeCompare(a.data.date)
  );

  const lines: string[] = [
    `# ${SITE.title} (${SITE.handle})`,
    '',
    `> ${SITE.tagline}`,
    '',
    `- Author: ${SITE.author.name} (@${SITE.handle})`,
    `- Location: ${SITE.location} (${SITE.coordinates})`,
    `- Motto: "${SITE.motto}"`,
    `- Canonical Site: ${SITE.url}`,
    ...SITE.social.map((s) => `- ${s.label}: ${s.href}`),
    '',
    '## Sections',
    `- Blog: ${SITE.url}/blog`,
    `- About & Projects: ${SITE.url}/about`,
    `- Books: ${SITE.url}/books`,
    `- Recipes: ${SITE.url}/recipes`,
    `- CV: ${SITE.url}/cv`,
    '',
    '## Writing',
    ...posts.map(
      (p) => `- [${p.data.title}](${SITE.url}/writing/${p.id}) (${p.data.date}) — ${p.data.summary}`
    ),
    '',
    '## Selected Works',
    ...WORKS.map(
      (w) => `- ${w.name} [${w.status} · ${w.date}] — ${w.metric}${w.href ? ` (${w.href})` : ''}`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
