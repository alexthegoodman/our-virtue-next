import type { Metadata } from "next";
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import { sermons } from "@/content/sermons";
import SermonPlayer from "@/components/SermonPlayer";
import JsonLd from "@/components/JsonLd";
import { SITE_NAME, SITE_URL, getAbsoluteUrl } from "@/lib/seo";
import styles from "./page.module.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Sermons",
  description:
    "Spoken sermons and reflections from Our Virtue, with embedded video and full transcripts.",
  alternates: {
    canonical: "/sermons",
  },
  openGraph: {
    title: "Sermons | Our Virtue",
    description:
      "Spoken sermons and reflections from Our Virtue, with embedded video and full transcripts.",
    url: "/sermons",
  },
};

export default function SermonsPage() {
  const [featuredSermon, ...archiveSermons] = sermons;
  const featuredUrl = featuredSermon
    ? getAbsoluteUrl(`/sermons/${featuredSermon.slug}`)
    : undefined;

  return (
    <div className={styles.container}>
      {featuredSermon && featuredUrl && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: featuredSermon.title,
            description: featuredSermon.excerpt,
            thumbnailUrl: `https://img.youtube.com/vi/${featuredSermon.youtubeId}/maxresdefault.jpg`,
            uploadDate: `${featuredSermon.publishedAt}T12:00:00Z`,
            duration: featuredSermon.durationIso,
            embedUrl: featuredSermon.embedUrl,
            url: featuredUrl,
            transcript: featuredSermon.transcript.map((p) => p.text).join(" "),
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              url: SITE_URL,
              logo: {
                "@type": "ImageObject",
                url: `${SITE_URL}/logo.png`,
              },
            },
          }}
        />
      )}

      <header className={styles.header}>
        <h1>Sermons</h1>
        <p className={styles.subtitle}>
          Spoken reflections from Our Virtue — watch with video or read along
          with the full transcript.
        </p>
      </header>

      {featuredSermon && (
        <article className={styles.featured}>
          <div className={styles.featuredHeader}>
            <div className={styles.meta}>
              <time dateTime={featuredSermon.publishedAt}>
                {new Date(
                  featuredSermon.publishedAt + "T12:00:00Z"
                ).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span>&middot;</span>
              <span>{featuredSermon.duration}</span>
              <span>&middot;</span>
              <span>{featuredSermon.speaker}</span>
            </div>

            <h2 className={`${styles.featuredTitle} ${serif.className}`}>
              <Link href={`/sermons/${featuredSermon.slug}`}>
                {featuredSermon.title}
              </Link>
            </h2>

            <p className={styles.excerpt}>{featuredSermon.excerpt}</p>
          </div>

          <SermonPlayer sermon={featuredSermon} showTranscripts={false} />
        </article>
      )}

      {archiveSermons.length > 0 && (
        <section className={styles.archiveSection} aria-labelledby="archive-heading">
          <h2 id="archive-heading" className={styles.archiveHeading}>
            Previous Sermons
          </h2>
          <div className={styles.sermonList}>
            {archiveSermons.map((sermon) => (
              <article key={sermon.slug} className={styles.sermonCard}>
                <div className={styles.meta}>
                  <time dateTime={sermon.publishedAt}>
                    {new Date(
                      sermon.publishedAt + "T12:00:00Z"
                    ).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                  <span>&middot;</span>
                  <span>{sermon.duration}</span>
                </div>

                <h3 className={styles.cardTitle}>
                  <Link href={`/sermons/${sermon.slug}`}>{sermon.title}</Link>
                </h3>

                <p className={styles.cardExcerpt}>{sermon.excerpt}</p>

                <Link
                  href={`/sermons/${sermon.slug}`}
                  className={styles.watchLink}
                >
                  Watch &amp; read transcript →
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
