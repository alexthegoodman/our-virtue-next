"use client";

import { ReactNode, Suspense } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import DiscussionPanel from "./discussions/DiscussionPanel";
import JsonLd from "./JsonLd";
import {
  SITE_URL,
  SUPPORTED_LOCALES,
  getAbsoluteUrl,
  getLocalizedPath,
} from "@/lib/seo";
import {
  getAllVerseRefsForPoem,
  getBlogPostsForPoem,
  getPoemCompanion,
  getPoemNavigation,
  getPoemStats,
  getSermonsForPoem,
} from "@/lib/poemNavigation";
import styles from "./PoemLayout.module.css";

interface PoemLayoutProps {
  children: ReactNode;
}

const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  ar: "العربية",
  bn: "বাংলা",
  es: "Español",
  fr: "Français",
  hi: "हिन्दी",
  id: "Bahasa Indonesia",
  ko: "한국어",
  ur: "اردو",
  zh: "中文",
};

export default function PoemLayout({ children }: PoemLayoutProps) {
  const pathname = usePathname() || "";
  const segments = pathname.split("/").filter(Boolean);
  const hasLocalePrefix =
    segments.length > 0 &&
    SUPPORTED_LOCALES.includes(
      segments[0] as (typeof SUPPORTED_LOCALES)[number]
    ) &&
    segments[0] !== "en";
  const locale = hasLocalePrefix ? segments[0] : "en";
  const isEnglish = locale === "en";

  const poemSegments = hasLocalePrefix ? segments.slice(1) : segments;
  const poemPath =
    poemSegments.length >= 2 ? `/${poemSegments[0]}/${poemSegments[1]}` : "";
  const nav = poemPath ? getPoemNavigation(poemPath) : null;
  const stats = poemPath ? getPoemStats(poemPath) : undefined;
  const companion = poemPath && isEnglish ? getPoemCompanion(poemPath) : undefined;
  const verseRefs = poemPath && isEnglish ? getAllVerseRefsForPoem(poemPath) : [];
  const referencingPosts =
    poemPath && isEnglish ? getBlogPostsForPoem(poemPath) : [];
  const referencingSermons =
    poemPath && isEnglish ? getSermonsForPoem(poemPath) : [];

  const pageUrl = pathname ? getAbsoluteUrl(pathname) : SITE_URL;
  const chapterHubUrl = nav ? getAbsoluteUrl(`/${nav.chapter.key}`) : "";

  // Clean stanzaPath for DiscussionPanel (strip locale prefix)
  const cleanedPath = pathname.replace(/\/\w{2}\//, "/");
  const stanzaPath = cleanedPath.split("/").slice(0, 3).join("/");

  const creativeWork: Record<string, unknown> = nav
    ? {
        "@type": "CreativeWork",
        headline: nav.current.title,
        name: nav.current.title,
        url: pageUrl,
        genre: "Poetry",
        inLanguage: locale,
        isPartOf: {
          "@type": "Book",
          "@id": `${SITE_URL}/#book`,
          name: "Our Virtue: An Introduction to God",
        },
        author: {
          "@type": "Person",
          name: "Alex Woodman",
        },
        ...(isEnglish && companion
          ? {
              description: companion.summary,
              keywords: companion.themes.join(", "),
            }
          : {}),
        ...(isEnglish && verseRefs.length > 0 ? { citation: verseRefs } : {}),
        ...(isEnglish
          ? {
              workTranslation: SUPPORTED_LOCALES.filter((l) => l !== "en").map(
                (l) => ({
                  "@type": "CreativeWork",
                  inLanguage: l,
                  url: getAbsoluteUrl(getLocalizedPath(poemPath, l)),
                })
              ),
            }
          : {
              translationOfWork: {
                "@type": "CreativeWork",
                inLanguage: "en",
                name: nav.current.title,
                url: getAbsoluteUrl(getLocalizedPath(poemPath, "en")),
              },
            }),
      }
    : {};

  return (
    <div className={styles.poemLayout}>
      {nav && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              creativeWork,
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
                    name: nav.chapter.title,
                    item: chapterHubUrl,
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: nav.current.title,
                    item: pageUrl,
                  },
                ],
              },
            ],
          }}
        />
      )}

      <div className={styles.poemContent}>
        {nav && isEnglish && (
          <div className={styles.contextHeader}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <Link href="/">Our Virtue</Link>
              <span aria-hidden="true">/</span>
              <Link href={`/${nav.chapter.key}`}>{nav.chapter.title}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{nav.current.title}</span>
            </nav>
            <div className={styles.byline}>
              <span>Alex Woodman</span>
              <span aria-hidden="true">&middot;</span>
              <span>
                Poem {nav.poemIndex + 1} of {nav.totalInChapter} in{" "}
                <Link href={`/${nav.chapter.key}`}>{nav.chapter.title}</Link>
              </span>
              {stats && (
                <>
                  <span aria-hidden="true">&middot;</span>
                  <span>
                    {stats.stanzaCount}{" "}
                    {stats.stanzaCount === 1 ? "stanza" : "stanzas"}
                  </span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{stats.readingMinutes} min read</span>
                </>
              )}
            </div>
          </div>
        )}

        {children}

        {nav && isEnglish && companion && (
          <div className={styles.companion}>
            <section className={styles.companionCard}>
              <h2 className={styles.companionHeading}>About This Poem</h2>
              <p className={styles.companionSummary}>{companion.summary}</p>
              {companion.themes.length > 0 && (
                <div className={styles.themeRow}>
                  {companion.themes.map((theme) => (
                    <span key={theme} className={styles.themeTag}>
                      {theme}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {companion.supportingVerses &&
              companion.supportingVerses.length > 0 &&
              !stats?.hasInlineSupportingVerses && (
                <section className={styles.companionCard}>
                  <h2 className={styles.companionHeading}>Scripture Context</h2>
                  <ul className={styles.verseList}>
                    {companion.supportingVerses.map((v) => (
                      <li key={v.reference}>
                        <strong>{v.reference}:</strong> {v.note}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

            <section className={styles.companionCard}>
              <h2 className={styles.companionHeading}>Reflect &amp; Apply</h2>
              <ul className={styles.questionList}>
                {companion.reflectionQuestions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <p className={styles.practicalStep}>
                <strong>Practice today:</strong> {companion.practicalStep}
              </p>
            </section>

            {(referencingPosts.length > 0 || referencingSermons.length > 0) && (
              <section className={styles.companionCard}>
                <h2 className={styles.companionHeading}>
                  Featured in Reflections &amp; Sermons
                </h2>
                <div className={styles.mediaList}>
                  {referencingSermons.map((sermon) => (
                    <Link
                      key={sermon.slug}
                      href={`/sermons/${sermon.slug}`}
                      className={styles.mediaItem}
                    >
                      <span className={styles.mediaBadge}>
                        Sermon &middot; {sermon.duration}
                      </span>
                      <strong>{sermon.title}</strong>
                    </Link>
                  ))}
                  {referencingPosts.map((post) => (
                    <Link
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      className={styles.mediaItem}
                    >
                      <span className={styles.mediaBadge}>
                        Blog &middot; {post.readingTime}
                      </span>
                      <strong>{post.title}</strong>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {nav.related.length > 0 && (
              <section className={styles.relatedSection}>
                <h2 className={styles.companionHeading}>Related Poems</h2>
                <div className={styles.relatedGrid}>
                  {nav.related.map((rel) => {
                    const relMeta = getPoemCompanion(rel.path);
                    return (
                      <Link
                        key={rel.path}
                        href={rel.path}
                        className={styles.relatedCard}
                      >
                        <span className={styles.relatedChapter}>
                          {rel.chapterTitle}
                        </span>
                        <strong className={styles.relatedTitle}>
                          {rel.title}
                        </strong>
                        {relMeta?.summary && (
                          <span className={styles.relatedDesc}>
                            {relMeta.summary}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {nav && (
          <nav
            className={styles.seqNav}
            aria-label={isEnglish ? "Poem navigation" : "Navigation"}
          >
            {nav.prev ? (
              <Link
                href={getLocalizedPath(nav.prev.path, locale)}
                className={styles.seqLink}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>
                  {isEnglish && <small>Previous Poem</small>}
                  <strong>{nav.prev.title}</strong>
                </span>
              </Link>
            ) : (
              <span />
            )}

            {nav.next && (
              <Link
                href={getLocalizedPath(nav.next.path, locale)}
                className={`${styles.seqLink} ${styles.seqNext}`}
              >
                <span>
                  {isEnglish && <small>Next Poem</small>}
                  <strong>{nav.next.title}</strong>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </nav>
        )}

        {nav && (
          <nav
            className={styles.langSwitcher}
            aria-label="Language editions"
          >
            {isEnglish && (
              <span className={styles.langLabel}>Read this poem in:</span>
            )}
            <div className={styles.langList}>
              {SUPPORTED_LOCALES.map((loc) => {
                const href = getLocalizedPath(poemPath, loc);
                const isCurrent = loc === locale;
                return (
                  <Link
                    key={loc}
                    href={href}
                    hrefLang={loc}
                    aria-current={isCurrent ? "page" : undefined}
                    className={
                      isCurrent ? styles.langActive : styles.langChip
                    }
                  >
                    {LOCALE_LABELS[loc] || loc}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      <div className={styles.discussionSidebar}>
        <Suspense fallback={<div>Loading discussions...</div>}>
          <DiscussionPanel stanzaPath={stanzaPath} />
        </Suspense>

        <section className={styles.alert}>
          <h2>Are you called to be a Dove?</h2>
          <p>We cannot be lukewarm and argumentative like the others. Adopt Our Virtue and become like Doves.</p>
          <p>The others only concern themselves with dogma and tradition. They care more about Jesus supernatural qualities than they do
            about love, peace, and forgiveness. They concern themselves with Jesus resurrection, but ignore the precepts of God.
          </p>
          <p>Rather, if you hunger for righteousness, yet hate obligation, rituals, and false unity, then Our Virtue could be a home for you.</p>
        </section>

        <div className={styles.sidebarLinks}>
          <Link href="/poverty-data/">Poverty Data</Link>
          <Link href="/free-book/">Free Book</Link>
          <Link href="/summary/">All Chapters</Link>
        </div>
      </div>
    </div>
  );
}
