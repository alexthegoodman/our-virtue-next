import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import CsvDownloadButton from "@/components/poverty-data/CsvDownloadButton";
import {
  formatIndicatorValue,
  INDICATOR_MAP,
  type IndicatorObservationRecord,
} from "@/lib/povertyIndicators";
import { formatDataTypeLabel, SUBREGION_NAMES } from "@/lib/povertyMapData";
import {
  getRegionSlug,
  sortObservationsForTopic,
  TOPIC_BY_SLUG,
  TOPIC_PAGES,
} from "@/lib/povertyPseo";
import {
  getAllDatasetsWithSlugs,
  getPovertyMapPayload,
} from "@/lib/povertyQueries";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import styles from "@/components/poverty-data/PovertyPseo.module.css";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const topic = TOPIC_BY_SLUG[params.slug];
  if (!topic) return {};

  return {
    title: topic.title,
    description: topic.metaDescription,
    alternates: {
      canonical: `/poverty-data/topics/${topic.slug}`,
    },
    openGraph: {
      title: `${topic.title} | ${SITE_NAME}`,
      description: topic.metaDescription,
      url: `/poverty-data/topics/${topic.slug}`,
      images: [{ url: "/geo/map2.png", alt: topic.title }],
    },
  };
}

export default async function TopicRankingPage({ params }: PageProps) {
  const topic = TOPIC_BY_SLUG[params.slug];
  if (!topic) notFound();

  const primaryDef = INDICATOR_MAP[topic.primaryIndicator];
  const [payload, datasetsWithSlugs] = await Promise.all([
    getPovertyMapPayload(),
    getAllDatasetsWithSlugs(),
  ]);

  const obsByCountry = new Map<string, Map<string, IndicatorObservationRecord>>();
  for (const o of payload.observations) {
    if (!obsByCountry.has(o.countryIso3)) obsByCountry.set(o.countryIso3, new Map());
    obsByCountry.get(o.countryIso3)!.set(o.indicatorKey, o);
  }

  const rankedRaw = payload.countries
    .map((country) => {
      const obs = obsByCountry.get(country.iso3)?.get(topic.primaryIndicator);
      return obs ? { country, obs } : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const ranked = sortObservationsForTopic(rankedRaw, topic.primaryIndicator);
  const maxValue = ranked.reduce((m, r) => Math.max(m, r.obs.value), 0) || 1;
  const avgValue =
    ranked.length > 0
      ? ranked.reduce((s, r) => s + r.obs.value, 0) / ranked.length
      : null;

  const regionAverages = SUBREGION_NAMES.map((region) => {
    const vals = ranked
      .filter((r) => r.country.region === region)
      .map((r) => r.obs.value);
    return {
      region,
      count: vals.length,
      avg: vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null,
    };
  });

  const relatedDatasets = datasetsWithSlugs.filter((ds) =>
    topic.datasetTypes.some((t) => ds.dataType.includes(t))
  );

  const secondaryDefs = topic.secondaryIndicators
    .map((k) => INDICATOR_MAP[k])
    .filter(Boolean);

  const csvColumns = [
    "Rank",
    "Country",
    "ISO3",
    "Region",
    primaryDef?.label || topic.primaryIndicator,
    "Year",
    "Type",
    ...secondaryDefs.map((d) => d.shortLabel),
    "Source",
  ];
  const csvRows = ranked.map((r, idx) => [
    String(idx + 1),
    r.country.name,
    r.country.iso3,
    r.country.region,
    r.obs.value.toFixed(primaryDef?.decimals ?? 1),
    String(r.obs.year),
    r.obs.isEstimate ? "Estimate" : "Survey",
    ...secondaryDefs.map((d) => {
      const s = obsByCountry.get(r.country.iso3)?.get(d.key);
      return s ? s.value.toFixed(d.decimals ?? 1) : "";
    }),
    r.obs.sourceOrg,
  ]);

  const topRow = ranked[0];
  const bottomRow = ranked[ranked.length - 1];
  const faqs: Array<{ q: string; a: string }> = [];
  if (topRow && primaryDef) {
    faqs.push({
      q: `Which African country ranks highest in need for ${topic.shortTitle.toLowerCase()}?`,
      a: `Among ${ranked.length} African countries with reported data, ${topRow.country.name} records ${formatIndicatorValue(topRow.obs.value, primaryDef.key)} (${topRow.obs.year}, ${topRow.obs.isEstimate ? "estimate" : "survey"}, source: ${topRow.obs.sourceOrg}).`,
    });
  }
  if (avgValue !== null && bottomRow && primaryDef) {
    faqs.push({
      q: `What is the African country average for ${primaryDef.shortLabel.toLowerCase()}?`,
      a: `The unweighted average across ${ranked.length} African countries is ${formatIndicatorValue(avgValue, primaryDef.key)}, ranging from ${formatIndicatorValue(topRow.obs.value, primaryDef.key)} (${topRow.country.name}) to ${formatIndicatorValue(bottomRow.obs.value, primaryDef.key)} (${bottomRow.country.name}).`,
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Poverty Data",
            item: `${SITE_URL}/poverty-data`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: topic.shortTitle,
            item: `${SITE_URL}/poverty-data/topics/${topic.slug}`,
          },
        ],
      },
      {
        "@type": "Dataset",
        name: topic.title,
        description: topic.metaDescription,
        url: `${SITE_URL}/poverty-data/topics/${topic.slug}`,
        spatialCoverage: { "@type": "Place", name: "Africa" },
        creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        isBasedOn: primaryDef?.sourceUrl || "https://data.worldbank.org/",
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className={styles.page}>
      <JsonLd data={jsonLd} />

      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/poverty-data">Poverty Data</Link>
        <span>/</span>
        <span>{topic.shortTitle}</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.kicker}>Indicator Ranking</span>
        <h1 className={styles.title}>{topic.title}</h1>
        <p className={styles.summary}>{topic.intro}</p>
        <div className={styles.heroActions}>
          <Link
            href={`/poverty-data/map?view=countries&indicator=${encodeURIComponent(topic.primaryIndicator)}`}
            className={styles.primaryBtn}
          >
            View on Country Map →
          </Link>
          <CsvDownloadButton
            filename={`${topic.slug}-africa-ranking.csv`}
            columns={csvColumns}
            rows={csvRows}
            label="Download Ranking CSV"
            className={styles.secondaryBtn}
          />
        </div>
        <div className={styles.metaRow}>
          <span>{ranked.length} African countries ranked</span>
          {avgValue !== null && primaryDef && (
            <span>
              Africa avg: {formatIndicatorValue(avgValue, primaryDef.key)}
            </span>
          )}
          {primaryDef && (
            <span>
              Source: {primaryDef.sourceOrg} ({primaryDef.sourceCode})
            </span>
          )}
        </div>
      </header>

      <section className={styles.kpiGrid} aria-label="Subregional averages">
        {regionAverages.map((ra) => (
          <Link
            key={ra.region}
            href={`/poverty-data/regions/${getRegionSlug(ra.region)}`}
            className={styles.kpiCard}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <span className={styles.kpiLabel}>{ra.region}</span>
            <span className={styles.kpiValue}>
              {ra.avg !== null && primaryDef
                ? formatIndicatorValue(ra.avg, primaryDef.key)
                : "—"}
            </span>
            <span className={styles.kpiMeta}>{ra.count} countries avg</span>
          </Link>
        ))}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>
          Country-by-Country Ranking ({primaryDef?.shortLabel})
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Country</th>
                <th>Region</th>
                <th>{primaryDef?.shortLabel}</th>
                <th>Year / Type</th>
                {secondaryDefs.map((d) => (
                  <th key={d.key}>{d.shortLabel}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ranked.map((r, idx) => {
                const widthPct = Math.max(
                  4,
                  Math.min(100, (r.obs.value / maxValue) * 100)
                );
                const isGoodFill = primaryDef?.direction === "lower_is_worse";
                return (
                  <tr key={r.country.iso3}>
                    <td>{idx + 1}</td>
                    <td>
                      <Link
                        href={`/poverty-data/countries/${r.country.slug}`}
                        className={styles.tableLink}
                      >
                        {r.country.name}
                      </Link>
                    </td>
                    <td>
                      <Link
                        href={`/poverty-data/regions/${getRegionSlug(r.country.region)}`}
                        style={{ color: "#5e5548", textDecoration: "none" }}
                      >
                        {r.country.region}
                      </Link>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={styles.barTrack} aria-hidden="true">
                        <span
                          className={`${styles.barFill} ${
                            isGoodFill ? styles.barFillGood : ""
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </span>
                      <strong>
                        {formatIndicatorValue(r.obs.value, r.obs.indicatorKey)}
                      </strong>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <span
                        className={
                          r.obs.isEstimate
                            ? styles.badgeEstimate
                            : styles.badgeSurvey
                        }
                      >
                        {r.obs.isEstimate ? "Estimate" : "Survey"} · {r.obs.year}
                      </span>
                    </td>
                    {secondaryDefs.map((d) => {
                      const s = obsByCountry.get(r.country.iso3)?.get(d.key);
                      return (
                        <td key={d.key}>
                          {s ? formatIndicatorValue(s.value, d.key) : "—"}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.noteBox}>
          <strong>Methodology &amp; Sources:</strong> {topic.methodologyNote}
          {primaryDef && (
            <>
              {" "}
              <a
                href={primaryDef.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#6e6424", fontWeight: 600 }}
              >
                Visit primary source ↗
              </a>
            </>
          )}
        </div>
      </section>

      {faqs.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Key Questions Answered</h2>
          <div className={styles.faqList}>
            {faqs.map((f) => (
              <div key={f.q} className={styles.faqItem}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {relatedDatasets.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Related Verified Datasets</h2>
          <div className={styles.cardGrid}>
            {relatedDatasets.slice(0, 6).map((ds) => (
              <Link
                key={ds.id}
                href={`/poverty-data/datasets/${ds.slug}`}
                className={styles.card}
              >
                <span className={styles.cardTag}>
                  {formatDataTypeLabel(ds.dataType)} · {ds.geographicScope}
                </span>
                <h3>{ds.title}</h3>
                {ds.description && <p>{ds.description}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Related Poems &amp; Essays</h2>
        <div className={styles.pillRow}>
          {topic.relatedReadings.map((r) => (
            <Link key={r.href} href={r.href} className={styles.pillLink}>
              {r.kind}: {r.title}
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Other Topics</h2>
        <div className={styles.pillRow}>
          {TOPIC_PAGES.filter((t) => t.slug !== topic.slug).map((t) => (
            <Link
              key={t.slug}
              href={`/poverty-data/topics/${t.slug}`}
              className={styles.pillLink}
            >
              {t.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
