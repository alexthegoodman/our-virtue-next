import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PovertyDataPageClient from "./PovertyDataPageClient";
import {
  getInitialRepositoryList,
  getPovertyMapPayload,
} from "@/lib/povertyQueries";
import { RELATED_VIRTUE_READINGS } from "@/lib/povertyIndicators";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function PovertyDataPage() {
  const [initialRepo, mapPayload] = await Promise.all([
    getInitialRepositoryList(10),
    getPovertyMapPayload(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Poverty Data Repository",
            item: `${SITE_URL}/poverty-data`,
          },
        ],
      },
      {
        "@type": "DataCatalog",
        name: "Our Virtue Poverty Data Repository",
        description:
          "Verified poverty, health, water, sanitation, food security, and enterprise datasets powering the Our Virtue interactive poverty map.",
        url: `${SITE_URL}/poverty-data`,
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
    ],
  };

  return (
    <div className={styles.container}>
      <JsonLd data={jsonLd} />

      <PovertyDataPageClient
        initialDataSources={initialRepo.dataSources}
        initialPagination={initialRepo.pagination}
        countryCount={mapPayload.countries.length}
        observationCount={mapPayload.observations.length}
      />

      <section className={styles.readingsSection} aria-labelledby="repo-readings-heading">
        <h2 id="repo-readings-heading" className={styles.readingsHeading}>
          Reflections &amp; Essays on Serving the Poor
        </h2>
        <p className={styles.readingsSub}>
          Pair empirical data with Our Virtue poems and essays on generosity,
          endurance, and practical love.
        </p>
        <div className={styles.readingsGrid}>
          {RELATED_VIRTUE_READINGS.slice(0, 4).map((item) => (
            <Link key={item.href} href={item.href} className={styles.readingCard}>
              <span className={styles.readingKind}>{item.kind}</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
