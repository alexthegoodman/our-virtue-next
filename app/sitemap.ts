import type { MetadataRoute } from "next";
import { blogPosts } from "@/content/blogPosts";
import { poemList } from "@/content/poems";
import { sermons } from "@/content/sermons";
import {
  passesCountryIndexGate,
  passesDatasetIndexGate,
  REGION_PAGES,
  TOPIC_PAGES,
} from "@/lib/povertyPseo";
import {
  getAllDatasetsWithSlugs,
  getPovertyMapPayload,
} from "@/lib/povertyQueries";
import {
  SUPPORTED_LOCALES,
  getAbsoluteUrl,
  getAllPoemEntries,
  getLocalizedPath,
  getPoemLanguageMap,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

// Update when poem composition, metadata, or chapter content changes.
// Kept explicit so serverless deploys do not stamp fake timestamps on unchanged URLs.
const POEMS_LAST_MODIFIED = new Date("2026-12-31T20:27:35Z");

function latestDate(dates: string[]): Date | undefined {
  if (dates.length === 0) return undefined;
  const max = dates
    .map((d) => new Date(`${d}T12:00:00Z`).getTime())
    .reduce((a, b) => Math.max(a, b), 0);
  return max > 0 ? new Date(max) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const latestBlogDate = latestDate(blogPosts.map((p) => p.publishedAt));
  const latestSermonDate = latestDate(sermons.map((s) => s.publishedAt));

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getAbsoluteUrl("/"),
      lastModified: POEMS_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: getAbsoluteUrl("/select-language"),
      lastModified: POEMS_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/summary"),
      lastModified: POEMS_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/blog"),
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/sermons"),
      lastModified: latestSermonDate,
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
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/poverty-data/map"),
      changeFrequency: "weekly",
      priority: 0.8,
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

  const chapterHubRoutes: MetadataRoute.Sitemap = poemList.map((chapter) => ({
    url: getAbsoluteUrl(`/${chapter.key}`),
    lastModified: POEMS_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const poemRoutes: MetadataRoute.Sitemap = [];
  for (const poem of getAllPoemEntries()) {
    const languages = getPoemLanguageMap(poem.path);
    for (const locale of SUPPORTED_LOCALES) {
      poemRoutes.push({
        url: getAbsoluteUrl(getLocalizedPath(poem.path, locale)),
        lastModified: POEMS_LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: locale === "en" ? 0.9 : 0.7,
        alternates: {
          languages,
        },
      });
    }
  }

  // Programmatic SEO routes for the Poverty Map & Data Repository
  const regionRoutes: MetadataRoute.Sitemap = REGION_PAGES.map((r) => ({
    url: getAbsoluteUrl(`/poverty-data/regions/${r.slug}`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const topicRoutes: MetadataRoute.Sitemap = TOPIC_PAGES.map((t) => ({
    url: getAbsoluteUrl(`/poverty-data/topics/${t.slug}`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  let countryRoutes: MetadataRoute.Sitemap = [];
  let datasetRoutes: MetadataRoute.Sitemap = [];

  try {
    const [payload, datasets] = await Promise.all([
      getPovertyMapPayload(),
      getAllDatasetsWithSlugs(),
    ]);

    const obsByIso = new Map<string, typeof payload.observations>();
    for (const o of payload.observations) {
      const list = obsByIso.get(o.countryIso3) ?? [];
      list.push(o);
      obsByIso.set(o.countryIso3, list);
    }

    countryRoutes = payload.countries
      .filter((c) => passesCountryIndexGate(obsByIso.get(c.iso3) ?? []))
      .map((c) => ({
        url: getAbsoluteUrl(`/poverty-data/countries/${c.slug}`),
        lastModified: c.dataUpdatedAt ? new Date(c.dataUpdatedAt) : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.75,
      }));

    datasetRoutes = datasets
      .filter((d) => passesDatasetIndexGate(d))
      .map((d) => ({
        url: getAbsoluteUrl(`/poverty-data/datasets/${d.slug}`),
        lastModified: new Date(d.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
  } catch (err) {
    console.warn("Skipping dynamic poverty sitemap routes:", err);
  }

  return [
    ...staticRoutes,
    ...regionRoutes,
    ...topicRoutes,
    ...countryRoutes,
    ...datasetRoutes,
    ...blogRoutes,
    ...sermonRoutes,
    ...chapterHubRoutes,
    ...poemRoutes,
  ];
}
