import { getCollection } from 'astro:content';

// Lists can pin a post. Feeds and article navigation stay chronological.
export async function publishedWriting(pinnedFirst = false) {
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  return posts.sort((a, b) => {
    const pin = Number(b.data.pinned) - Number(a.data.pinned);
    const date = b.data.date.localeCompare(a.data.date);
    return (pinnedFirst ? pin || date : date || pin) || a.id.localeCompare(b.id);
  });
}

export async function writingArchive() {
  const posts = await publishedWriting(true);
  const groups = new Map<string, typeof posts>();
  for (const post of posts) {
    const key = post.data.pinned ? 'Pinned' : post.data.date.slice(0, 4);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(post);
  }
  const categories = [...new Set(posts.map((post) => post.data.category))];
  return { groups: [...groups.entries()], categories, total: posts.length };
}
