"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react";
import { blogPosts } from "@/content/blogPosts";
import styles from "./BlogPostLayout.module.css";

interface BlogPostLayoutProps {
  children: ReactNode;
}

export default function BlogPostLayout({ children }: BlogPostLayoutProps) {
  const pathname = usePathname();
  const slug = pathname?.replace(/^\/blog\/?/, "").replace(/\/$/, "");
  const post = blogPosts.find((p) => p.slug === slug);

  return (
    <div className={styles.container}>
      <Link href="/blog" className={styles.backLink}>
        <ArrowLeft size={16} />
        Back to Our Virtue Blog
      </Link>

      {post && (
        <div className={styles.metaHeader}>
          <div className={styles.metaRow}>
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
            <span>•</span>
            <span>Our Virtue Perspective</span>
          </div>

          <div className={styles.sourceCard}>
            <div className={styles.sourceLabel}>Responding To</div>
            <a
              href={post.sourceArticle.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sourceLink}
            >
              {post.sourceArticle.title}
              <ArrowSquareOut size={16} />
            </a>
            <div className={styles.sourceByline}>
              {post.sourceArticle.publication} • By {post.sourceArticle.author} •{" "}
              {new Date(
                post.sourceArticle.publishedAt + "T12:00:00Z"
              ).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>
      )}

      <article className={styles.blogArticle}>{children}</article>

      {post && post.referencedPoems.length > 0 && (
        <aside className={styles.poemsFooter}>
          <h3>Poems Referenced in This Reflection</h3>
          <div className={styles.poemChips}>
            {post.referencedPoems.map((poem) => (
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
