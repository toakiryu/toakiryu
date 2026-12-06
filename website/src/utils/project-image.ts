import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/projects/*/*.png',
  { eager: true },
);

export function projectImage(slug: string, name: 'banner' | 'fullpage') {
  return images[`../assets/projects/${slug}/${name}.png`]?.default;
}
