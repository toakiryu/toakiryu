import { getCollection } from 'astro:content';

/**
 * 公開されているプロジェクトを取得する
 * @returns
 */
export async function getPublicProjects() {
  const c = await getCollection('projects', ({ data }) => data.public);
  return c.toSorted(
    (a, b) => b.data.created_at.getTime() - a.data.created_at.getTime(),
  );
}

/**
 * 最新◯件のプロジェクトを取得する
 * @param limit
 * @returns
 */
export async function getLatestProjects(limit: number = 5) {
  const c = await getPublicProjects();

  return c.slice(0, limit);
}
