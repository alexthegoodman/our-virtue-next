import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cormorant_Garamond } from "next/font/google";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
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

export function generateStaticParams() {
  return sermons.map((sermon) => ({
    slug: sermon.slug,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const sermon = sermons.find((s) => s.slug === params.slug);
  if (!sermon) {
    return {};
  }

  return {
    title: `${sermon.title} — Sermons`,
    description: sermon.excerpt,
    alternates: {
      canonical: `/sermons/${sermon.slug}`,
    },
    openGraph: {
      type: "video.other",
      title: `${sermon.title} | Our Virtue Sermons`,
      description: sermon.excerpt,
      url: `/sermons/${sermon.slug}`,
      images: [
        {
          url: `https://img.youtube.com/vi/${sermon.youtubeId}/maxresdefault.jpg`,
          alt: sermon.title,
        },
      ],
    },
  };
}

export default function SermonDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const sermon = sermons.find((s) => s.slug === params.slug);
  if (!sermon) {
    notFound();
  }

  const sermonUrl = getAbsoluteUrl(`/sermons/${sermon.slug}`);

  return (
    <div className={styles.container}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: sermon.title,
          description: sermon.excerpt,
          thumbnailUrl: `https://img.youtube.com/vi/${sermon.youtubeId}/maxresdefault.jpg`,
          uploadDate: `${sermon.publishedAt}T12:00:00Z`,
          duration: sermon.durationIso,
          embedUrl: sermon.embedUrl,
          url: sermonUrl,
          transcript: sermon.transcript.map((p) => p.text).join(" "),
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

      <Link href="/sermons" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Sermons
      </Link>

      <header className={styles.header}>
        <div className={styles.meta}>
          <time dateTime={sermon.publishedAt}>
            {new Date(sermon.publishedAt + "T12:00:00Z").toLocaleDateString(
              "en-US",
              {
                year: "numeric",
                month: "long",
                day: "numeric",
              }
            )}
          </time>
          <span>&middot;</span>
          <span>{sermon.duration}</span>
          <span>&middot;</span>
          <span>{sermon.speaker}</span>
        </div>

        <h1 className={`${styles.title} ${serif.className}`}>{sermon.title}</h1>
        <p className={styles.excerpt}>{sermon.excerpt}</p>
      </header>

      <SermonPlayer sermon={sermon} showTranscripts={true} />

      {sermon.referencedPoems.length > 0 && (
        <aside className={styles.poemsFooter}>
          <h2>Related Poems from Our Virtue</h2>
          <div className={styles.poemChips}>
            {sermon.referencedPoems.map((poem) => (
              <Link key={poem.path} href={poem.path} className={styles.poemChip}>
                {poem.title}
              </Link>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}
