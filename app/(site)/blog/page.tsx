import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/content/blogPosts";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Reflections on faith, culture, and current events from Our Virtue's poetic perspective.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog | Our Virtue",
    description:
      "Reflections on faith, culture, and current events from Our Virtue's poetic perspective.",
    url: "/blog",
  },
};

export default function BlogIndexPage() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Our Virtue Blog</h1>
        <p className={styles.subtitle}>
          Long-form reflections on contemporary church life, culture, and public
          witness—read through the lens of Our Virtue&apos;s poems.
        </p>
      </header>

      <div className={styles.postList}>
        {blogPosts.map((post) => (
          <article key={post.slug} className={styles.postCard}>
            <div className={styles.meta}>
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt + "T12:00:00Z").toLocaleDateString(
                  "en-US",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
              </time>
              <span>•</span>
              <span>{post.readingTime}</span>
            </div>

            <h2 className={styles.postTitle}>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>

            <p className={styles.excerpt}>{post.excerpt}</p>

            <div className={styles.sourceNote}>
              Responding to <em>{post.sourceArticle.title}</em> (
              {post.sourceArticle.publication})
            </div>

            <Link href={`/blog/${post.slug}`} className={styles.readMore}>
              Read full reflection →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
