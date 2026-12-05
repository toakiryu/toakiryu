import type { APIRoute, GetStaticPaths } from 'astro';
import { getEntry, type CollectionEntry } from 'astro:content';

import { localeStaticPaths } from '@/i18n/routing';
import { Markdown } from '@/layouts/Markdown';
import { getPublicProjects } from '@/utils/projects';
import { MergeStaticPaths } from '@/utils/static-paths';

export const getStaticPaths = (async () => {
  const cc = await getPublicProjects();
  const latestPaths = cc.map((c) => ({
    params: { slug: c.id },
    props: { c },
  }));
  return MergeStaticPaths(localeStaticPaths, latestPaths)();
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { c } = props as { c: CollectionEntry<'projects'> };
  const author = await getEntry(c.data.author);
  if (!author) {
    throw new Error(
      `Author "${c.data.author.id}" not found for project "${c.id}"`,
    );
  }

  return Markdown({
    data: { ...c.data, author: author.data },
    body: c.body ?? '',
  });
};
