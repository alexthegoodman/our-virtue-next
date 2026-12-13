"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react";
import { blogPosts } from "@/content/blogPosts";
import JsonLd from "./JsonLd";
import { SITE_NAME, SITE_URL, getAbsoluteUrl } from "@/lib/seo";
import styles from "./BlogPostLayout.module.css";

interface BlogPostLayoutProps {
  children: ReactNode;
}

export default function BlogPostLayout({ children }: BlogPostLayoutProps) {
  const pathname = usePathname();
  const slug = pathname?.replace(/^\/blog\/?/, "").replace(/\/$/, "");
  const post = blogPosts.find((p) => p.slug === slug);
  const postUrl = post ? getAbsoluteUrl(`/blog/${post.slug}`) : undefined;

  return (
    <div className={styles.container}>
      {post && postUrl && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            datePublished: post.publishedAt,
            dateModified: post.publishedAt,
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": postUrl,
            },
            url: postUrl,
            author: {
              "@type": "Person",
              name: "Alex Woodman",
            },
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
