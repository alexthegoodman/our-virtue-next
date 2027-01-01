import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PovertyDataPageClient from "./PovertyDataPageClient";
import {
  getInitialRepositoryList,
  getPovertyMapPayload,
} from "@/lib/povertyQueries";
import { RELATED_VIRTUE_READINGS } from "@/lib/povertyIndicators";
import {
  passesCountryIndexGate,
  REGION_PAGES,
  TOPIC_PAGES,
} from "@/lib/povertyPseo";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import pseoStyles from "@/components/poverty-data/PovertyPseo.module.css";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function PovertyDataPage() {
  const [initialRepo, mapPayload] = await Promise.all([
    getInitialRepositoryList(10),
    getPovertyMapPayload(),
  ]);

  const obsByIso = new Map<string, typeof mapPayload.observations>();
  for (const o of mapPayload.observations) {
    const list = obsByIso.get(o.countryIso3) ?? [];
    list.push(o);
    obsByIso.set(o.countryIso3, list);
  }
  const indexableCountries = mapPayload.countries.filter((c) =>
    passesCountryIndexGate(obsByIso.get(c.iso3) ?? [])
  );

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

      {/* Hub-and-Spoke Directory Links (Zero Orphan Pages) */}
      <div className={pseoStyles.page} style={{ paddingTop: 24, paddingBottom: 12 }}>
        <section className={pseoStyles.section}>
          <h2 className={pseoStyles.sectionTitle}>Browse by Region</h2>
          <p className={pseoStyles.sectionSubtitle}>
            Open regional briefs combining World Bank country averages with
            verified research reports and CSV downloads.
          </p>
          <div className={pseoStyles.pillRow}>
            {REGION_PAGES.map((region) => (
              <Link
                key={region.slug}
                href={`/poverty-data/regions/${region.slug}`}
                className={pseoStyles.pillLink}
              >
                {region.name}
              </Link>
            ))}
          </div>
        </section>

        <section className={pseoStyles.section}>
          <h2 className={pseoStyles.sectionTitle}>Browse by Topic &amp; Ranking</h2>
          <p className={pseoStyles.sectionSubtitle}>
            Compare African countries side by side on extreme poverty, child and
            maternal mortality, clean water, food insecurity, literacy, energy,
            and economic opportunity.
          </p>
          <div className={pseoStyles.pillRow}>
            {TOPIC_PAGES.map((topic) => (
              <Link
                key={topic.slug}
                href={`/poverty-data/topics/${topic.slug}`}
                className={pseoStyles.pillLink}
              >
                {topic.shortTitle}
              </Link>
            ))}
          </div>
        </section>

        {indexableCountries.length > 0 && (
          <section className={pseoStyles.section}>
            <h2 className={pseoStyles.sectionTitle}>
              Country Profiles ({indexableCountries.length})
            </h2>
            <p className={pseoStyles.sectionSubtitle}>
              Each country page compiles verified indicators, regional peer
              comparisons, survey vs. estimate badges, copyable citations, and
              one-click CSV exports.
            </p>
            <div className={pseoStyles.pillRow}>
              {indexableCountries.map((country) => (
                <Link
                  key={country.iso3}
                  href={`/poverty-data/countries/${country.slug}`}
                  className={pseoStyles.pillLink}
                >
                  {country.name}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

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
