import type { MetadataRoute } from "next";
import { blogPosts } from "@/content/blogPosts";
import { sermons } from "@/content/sermons";
import {
  SUPPORTED_LOCALES,
  getAbsoluteUrl,
  getAllPoemEntries,
  getLocalizedPath,
  getPoemLanguageMap,
} from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getAbsoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: getAbsoluteUrl("/select-language"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/summary"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/blog"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/sermons"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/free-book"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: getAbsoluteUrl("/poverty-data"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: getAbsoluteUrl("/poverty-data/map"),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: getAbsoluteUrl("/churches"),
      changeFrequency: "daily",
      priority: 0.7,
    },
  ];

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: getAbsoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(`${post.publishedAt}T12:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const sermonRoutes: MetadataRoute.Sitemap = sermons.map((sermon) => ({
    url: getAbsoluteUrl(`/sermons/${sermon.slug}`),
    lastModified: new Date(`${sermon.publishedAt}T12:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const poemRoutes: MetadataRoute.Sitemap = [];
  for (const poem of getAllPoemEntries()) {
    const languages = getPoemLanguageMap(poem.path);
    for (const locale of SUPPORTED_LOCALES) {
      poemRoutes.push({
        url: getAbsoluteUrl(getLocalizedPath(poem.path, locale)),
        changeFrequency: "monthly",
        priority: locale === "en" ? 0.9 : 0.7,
        alternates: {
          languages,
        },
      });
    }
  }

  return [...staticRoutes, ...blogRoutes, ...sermonRoutes, ...poemRoutes];
}
