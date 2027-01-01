import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cormorant_Garamond } from "next/font/google";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { poemList } from "@/content/poems";
import {
  getBlogPostsForChapter,
  getChapterDetails,
  getPoemCompanion,
  getPoemStats,
  getSermonsForChapter,
} from "@/lib/poemNavigation";
import JsonLd from "@/components/JsonLd";
import { SITE_NAME, SITE_URL, getAbsoluteUrl } from "@/lib/seo";
import styles from "./page.module.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const dynamicParams = false;

export function generateStaticParams() {
  return poemList.map((chapter) => ({
    chapter: chapter.key,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { chapter: string };
}): Metadata {
  const details = getChapterDetails(params.chapter);
  if (!details) return {};

  const { chapter, summary } = details;
  const title = `${chapter.title} Poems`;
  const description =
    summary?.description ||
    `Read all ${chapter.items.length} poems in the ${chapter.title} chapter of Our Virtue.`;
  const url = getAbsoluteUrl(`/${chapter.key}`);
  const ogImageUrl = `/og?chapter=${encodeURIComponent(chapter.key)}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${chapter.title} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [ogImageUrl],
    },
  };
}

export default function ChapterHubPage({
  params,
}: {
  params: { chapter: string };
}) {
  const details = getChapterDetails(params.chapter);
  if (!details) {
    notFound();
  }

  const { chapter, summary, prevChapter, nextChapter } = details;
  const chapterUrl = getAbsoluteUrl(`/${chapter.key}`);
  const relatedBlogPosts = getBlogPostsForChapter(chapter.key);
  const relatedSermons = getSermonsForChapter(chapter.key);

  const chapterJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${chapter.title} — Our Virtue`,
        description: summary?.description,
        url: chapterUrl,
        inLanguage: "en",
        isPartOf: {
          "@type": "Book",
          "@id": `${SITE_URL}/#book`,
          name: "Our Virtue: An Introduction to God",
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: chapter.items.length,
          itemListElement: chapter.items.map((poem, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: poem.title,
            url: getAbsoluteUrl(poem.path),
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Our Virtue",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Poems Summary",
            item: getAbsoluteUrl("/summary"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: chapter.title,
            item: chapterUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className={styles.container}>
      <JsonLd data={chapterJsonLd} />

      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Our Virtue</Link>
        <span aria-hidden="true">/</span>
        <Link href="/summary">All Chapters</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{chapter.title}</span>
      </nav>

      <header className={styles.header}>
        <div className={styles.eyebrow}>
          Chapter of Our Virtue &middot; {chapter.items.length} poems
        </div>
        <h1 className={`${styles.title} ${serif.className}`}>{chapter.title}</h1>
        {summary?.description && (
          <p className={styles.description}>{summary.description}</p>
        )}

        {summary?.themes && summary.themes.length > 0 && (
          <div className={styles.themes}>
            {summary.themes.map((theme) => (
              <span key={theme} className={styles.themeChip}>
                {theme}
              </span>
            ))}
          </div>
        )}
      </header>

      <section className={styles.poemsSection} aria-labelledby="chapter-poems-heading">
        <h2 id="chapter-poems-heading" className={styles.sectionHeading}>
          Poems in {chapter.title}
        </h2>
        <div className={styles.poemGrid}>
          {chapter.items.map((poem, index) => {
            const stats = getPoemStats(poem.path);
            const companion = getPoemCompanion(poem.path);
            return (
              <Link key={poem.path} href={poem.path} className={styles.poemCard}>
                <div className={styles.cardMeta}>
                  <span>Poem {index + 1}</span>
                  {stats && (
                    <span>
                      {stats.stanzaCount}{" "}
                      {stats.stanzaCount === 1 ? "stanza" : "stanzas"} &middot;{" "}
                      {stats.readingMinutes} min read
                    </span>
                  )}
                </div>
                <h3 className={`${styles.poemTitle} ${serif.className}`}>
                  {poem.title}
                </h3>
                {stats?.openingLine && (
                  <p className={`${styles.openingLine} ${serif.className}`}>
                    &ldquo;{stats.openingLine}&rdquo;
                  </p>
                )}
                {companion?.summary && (
                  <p className={styles.poemSummary}>{companion.summary}</p>
                )}
                <span className={styles.readLink}>
                  Read poem <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {summary?.uniqueAspects && summary.uniqueAspects.length > 0 && (
        <section className={styles.highlights}>
          <h2 className={styles.sectionHeading}>What Stands Out in This Chapter</h2>
          <ul>
            {summary.uniqueAspects.map((aspect) => (
              <li key={aspect}>{aspect}</li>
            ))}
          </ul>
        </section>
      )}

      {(relatedBlogPosts.length > 0 || relatedSermons.length > 0) && (
        <section className={styles.relatedMedia}>
          <h2 className={styles.sectionHeading}>
            Related Reflections &amp; Sermons
          </h2>
          <div className={styles.mediaGrid}>
            {relatedSermons.map((sermon) => (
              <Link
                key={sermon.slug}
                href={`/sermons/${sermon.slug}`}
                className={styles.mediaCard}
              >
                <span className={styles.mediaType}>
                  Sermon &middot; {sermon.duration}
                </span>
                <h3>{sermon.title}</h3>
                <p>{sermon.excerpt}</p>
              </Link>
            ))}
            {relatedBlogPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className={styles.mediaCard}
              >
                <span className={styles.mediaType}>
                  Blog &middot; {post.readingTime}
                </span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav className={styles.chapterNav} aria-label="Chapter navigation">
        {prevChapter ? (
          <Link href={`/${prevChapter.key}`} className={styles.navLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>
              <small>Previous Chapter</small>
              <strong>{prevChapter.title}</strong>
            </span>
          </Link>
        ) : (
          <Link href="/summary" className={styles.navLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>
              <small>Overview</small>
              <strong>All Chapters</strong>
            </span>
          </Link>
        )}

        {nextChapter ? (
          <Link
            href={`/${nextChapter.key}`}
            className={`${styles.navLink} ${styles.navNext}`}
          >
            <span>
              <small>Next Chapter</small>
              <strong>{nextChapter.title}</strong>
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/summary"
            className={`${styles.navLink} ${styles.navNext}`}
          >
            <span>
              <small>Overview</small>
              <strong>All Chapters</strong>
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
