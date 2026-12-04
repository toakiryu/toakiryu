import { getCollection } from 'astro:content';

/**
 * 公開されている投稿を取得する
 * @returns
 */
export async function getPublicPosts() {
  const c = await getCollection('posts', ({ data }) => data.public);
  return c.toSorted(
    (a, b) => b.data.created_at.getTime() - a.data.created_at.getTime(),
  );
}

/**
 * 最新◯件の投稿を取得する
 * @param limit
 * @returns
 */
export async function getLatestPosts(limit: number = 5) {
  const c = await getPublicPosts();

  return c.slice(0, limit);
}
