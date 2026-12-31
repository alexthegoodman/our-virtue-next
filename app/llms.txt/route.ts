import { blogPosts } from "@/content/blogPosts";
import { categorySummaries } from "@/content/categorySummaries";
import { poemCompanion } from "@/content/poemCompanion";
import { poemList } from "@/content/poems";
import { sermons } from "@/content/sermons";
import { getAllVerseRefsForPoem } from "@/lib/poemNavigation";
import { SITE_DESCRIPTION, SITE_NAME, SUPPORTED_LOCALES, getAbsoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

const LOCALE_NAMES: Record<string, string> = {
  en: "English (default root path)",
  ar: "Arabic (/ar/...)",
  bn: "Bengali (/bn/...)",
  es: "Spanish (/es/...)",
  fr: "French (/fr/...)",
  hi: "Hindi (/hi/...)",
  id: "Indonesian (/id/...)",
  ko: "Korean (/ko/...)",
  ur: "Urdu (/ur/...)",
  zh: "Chinese (/zh/...)",
};

function buildLlmsTxt(): string {
  const lines: string[] = [];

  lines.push(`# ${SITE_NAME}`);
  lines.push("");
  lines.push(`> ${SITE_DESCRIPTION}`);
  lines.push("");
  lines.push(
    `Our Virtue is a collection of 60 modern devotional poems by Alex Woodman organized into 11 chapters and translated into 10 languages. Each poem pairs plain, contemporary verse with scripture references, reflection questions, and practical takeaways focused on love, peace, humility, forgiveness, and serving the poor.`
  );
  lines.push("");

  lines.push("## Overview & Key Pages");
  lines.push("");
  lines.push(`- [Home](${getAbsoluteUrl("/")}): Introduction to Our Virtue.`);
  lines.push(
    `- [Summary of Poems](${getAbsoluteUrl("/summary")}): Overview of all 11 chapters, recurring themes, and spiritual framework.`
  );
  lines.push(
    `- [Select Language](${getAbsoluteUrl("/select-language")}): Read Our Virtue in 10 languages.`
  );
  lines.push(
    `- [Blog](${getAbsoluteUrl("/blog")}): Long-form reflections connecting current events and church life to Our Virtue's poems.`
  );
  lines.push(
    `- [Sermons](${getAbsoluteUrl("/sermons")}): Video sermons with full transcripts and related poem links.`
  );
  lines.push(
    `- [Free Book](${getAbsoluteUrl("/free-book")}): Request a free physical copy of Our Virtue.`
  );
  lines.push(
    `- [Poverty Data](${getAbsoluteUrl("/poverty-data")}): Poverty data repository and interactive map (${getAbsoluteUrl("/poverty-data/map")}).`
  );
  lines.push("");

  lines.push("## Chapters");
  lines.push("");
  for (const chapter of poemList) {
    const summary = categorySummaries.find((c) => c.key === chapter.key);
    const desc = summary?.description ?? `${chapter.items.length} poems.`;
    lines.push(
      `- [${chapter.title}](${getAbsoluteUrl(`/${chapter.key}`)}): ${chapter.items.length} poems — ${desc}`
    );
  }
  lines.push("");

  lines.push("## Poems");
  lines.push("");
  for (const chapter of poemList) {
    lines.push(`### ${chapter.title}`);
    lines.push("");
    for (const poem of chapter.items) {
      const companion = poemCompanion[poem.path];
      const verses = getAllVerseRefsForPoem(poem.path);
      const summaryText = companion?.summary ?? "";
      const verseNote =
        verses.length > 0 ? ` (Scripture: ${verses.join(", ")})` : "";
      lines.push(
        `- [${poem.title}](${getAbsoluteUrl(poem.path)}): ${summaryText}${verseNote}`
      );
    }
    lines.push("");
  }

  lines.push("## Blog Reflections");
  lines.push("");
  for (const post of blogPosts) {
    lines.push(
      `- [${post.title}](${getAbsoluteUrl(`/blog/${post.slug}`)}): ${post.excerpt}`
    );
  }
  lines.push("");

  lines.push("## Sermons");
  lines.push("");
  for (const sermon of sermons) {
    lines.push(
      `- [${sermon.title}](${getAbsoluteUrl(`/sermons/${sermon.slug}`)}): ${sermon.excerpt} (${sermon.duration}, ${sermon.speaker})`
    );
  }
  lines.push("");

  lines.push("## Translations");
  lines.push("");
  lines.push(
    "Every poem is available in 10 languages with reciprocal `hreflang` annotations. Append the locale prefix to any poem path:"
  );
  lines.push("");
  for (const locale of SUPPORTED_LOCALES) {
    lines.push(`- ${LOCALE_NAMES[locale] ?? locale}`);
  }
  lines.push("");

  return lines.join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
