"use client";

import { ReactNode, Suspense } from "react";
import { usePathname } from "next/navigation";
import DiscussionPanel from "./discussions/DiscussionPanel";
import OurChurchCTA from "./OurChurchCTA";
import JsonLd from "./JsonLd";
import { poemList } from "@/content/poems";
import { SITE_URL, SUPPORTED_LOCALES, getAbsoluteUrl } from "@/lib/seo";
import styles from "./PoemLayout.module.css";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";

interface PoemLayoutProps {
  children: ReactNode;
}

export default function PoemLayout({ children }: PoemLayoutProps) {
  const pathname = usePathname();
  const segments = (pathname || "").split("/").filter(Boolean);
  const hasLocalePrefix =
    segments.length > 0 &&
    SUPPORTED_LOCALES.includes(segments[0] as (typeof SUPPORTED_LOCALES)[number]) &&
    segments[0] !== "en";
  const locale = hasLocalePrefix ? segments[0] : "en";
  const poemSegments = hasLocalePrefix ? segments.slice(1) : segments;
  const poemPath = poemSegments.length >= 2 ? `/${poemSegments[0]}/${poemSegments[1]}` : "";
  const chapter = poemList.find((c) => c.key === poemSegments[0]);
  const poemItem = chapter?.items.find((i) => i.path === poemPath);
  const pageUrl = pathname ? getAbsoluteUrl(pathname) : SITE_URL;

  // clean this path to remove /??/ (language) from the pathname
  const cleanedPath = pathname.replace(/\/\w{2}\//, "/"); // e.g., /en/poems/1 becomes /poems/1
  const stanzaPath = cleanedPath.split("/").slice(0, 3).join("/"); // e.g., /poems/1

  return (
    <div className={styles.poemLayout}>
      {poemItem && chapter && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CreativeWork",
                name: poemItem.title,
                url: pageUrl,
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
                    name: chapter.title,
                    item: getAbsoluteUrl("/summary"),
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: poemItem.title,
                    item: pageUrl,
                  },
                ],
              },
            ],
          }}
        />
      )}
      <div className={styles.poemContent}>{children}</div>
      <div className={styles.discussionSidebar}>
        {/* <OurChurchCTA /> */}
        <Suspense fallback={<div>Loading discussions...</div>}>
          <DiscussionPanel stanzaPath={stanzaPath} />
        </Suspense>

        <div>
          <Link href="/poverty-data/">Poverty Data</Link>
          <Link href="/free-book/">Free Book</Link>
          <Link href="/privacy-policy/">Privacy Policy</Link>
          <Link href="/terms-conditions/">Terms & Conditions</Link>
        </div>
      </div>
    </div>
  );
}
