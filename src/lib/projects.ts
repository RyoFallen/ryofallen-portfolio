import { getCollection } from 'astro:content';

/** All projects, sorted by `order` (getCollection order is not guaranteed). */
export async function getProjects() {
  const all = await getCollection('projects');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export const pad = (n: number) => String(n).padStart(2, '0');
