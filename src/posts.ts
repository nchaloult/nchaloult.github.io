import { getCollection, type CollectionEntry } from "astro:content";

const WORDS_PER_MINUTE = 175;

export async function getPosts(): Promise<CollectionEntry<"blog">[]> {
  return (await getCollection("blog")).sort(
    (a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime(),
  );
}

export function getPostPath(post: CollectionEntry<"blog">): string {
  return `/blog/${post.id}/`;
}

export function getReadTimeMinutes(post: CollectionEntry<"blog">): number {
  const wordCount = post.body?.trim().split(/\s+/).length ?? 0;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
