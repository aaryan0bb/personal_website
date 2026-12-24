import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "../site.config";
import { u } from "../lib/url";

export async function GET(context) {
  const posts = (await getCollection("blog", ({ data }) => !data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  return rss({
    title: `${SITE.name} · Blog`,
    description: "Notes on building RL environments, training recipes, and whatever I am learning.",
    site: context.site ?? SITE.url,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: u(`/blog/${p.id}/`),
    })),
  });
}
