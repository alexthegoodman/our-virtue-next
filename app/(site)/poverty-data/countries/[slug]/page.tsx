import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import CopyCitationButton from "@/components/poverty-data/CopyCitationButton";
import CsvDownloadButton from "@/components/poverty-data/CsvDownloadButton";
import {
  formatCompactNumber,
  formatIndicatorValue,
  INDICATOR_MAP,
  RELATED_VIRTUE_READINGS,
} from "@/lib/povertyIndicators";
import { formatDataTypeLabel, normalizeGeographicScope } from "@/lib/povertyMapData";
import {
  buildCitation,
  buildCountryExecutiveSummary,
  getRegionSlug,
  passesCountryIndexGate,
  TOPIC_PAGES,
} from "@/lib/povertyPseo";
import {
  getAllDatasetsWithSlugs,
  getCountryPageData,
} from "@/lib/povertyQueries";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import styles from "@/components/poverty-data/PovertyPseo.module.css";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { slug: string };
}

const HEADLINE_KEYS = [
  "poverty_300_2021ppp",
  "mpm_headcount",
  "u5_mortality",
  "basic_water",
  "undernourishment",
  "electricity_access",
];

const GROUP_SECTIONS = [
  {
    title: "Poverty, Food Security & Inequality",
    keys: [
      "poverty_300_2021ppp",
      "poverty_420_2021ppp",
      "mpm_headcount",
      "poverty_national",
      "undernourishment",
      "gini_index",
    ],
  },
  {
    title: "Health, Clean Water & Sanitation",
    keys: [
      "u5_mortality",
      "maternal_mortality",
      "life_expectancy",
      "basic_water",
      "basic_sanitation",
    ],
  },
  {
    title: "Education, Energy, Digital & Economy",
    keys: [
      "adult_literacy",
      "electricity_access",
      "internet_users",
      "gdp_per_capita",
      "agriculture_gdp_share",
      "rural_population_pct",
    ],
  },
];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await getCountryPageData(params.slug);
  if (!data) return {};

  const { country, observations } = data;
  const indexable = passesCountryIndexGate(observations);
  const p3 = observations.find((o) => o.indicatorKey === "poverty_300_2021ppp");
  const u5 = observations.find((o) => o.indicatorKey === "u5_mortality");

  const bits: string[] = [];
  if (p3) {
    bits.push(
      `extreme poverty at ${p3.value.toFixed(1)}% ($3.00/day, 2021 PPP, ${p3.year})`
    );
  }
  if (u5) {
    bits.push(`under-5 mortality at ${u5.value.toFixed(1)} per 1,000 live births`);
  }

  const description =
    bits.length > 0
      ? `Explore ${country.name} (${country.region}) indicators: ${bits.join(", ")}, plus clean water, food security, literacy, electricity, and CSV downloads.`
      : `Country profile for ${country.name} (${country.region}) in the Our Virtue Poverty Data Repository.`;

  return {
    title: `${country.name} Poverty, Health & Economic Data`,
    description,
    alternates: {
      canonical: `/poverty-data/countries/${country.slug}`,
    },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: `${country.name} Poverty & Health Data | ${SITE_NAME}`,
      description,
      url: `/poverty-data/countries/${country.slug}`,
      images: [{ url: "/geo/map2.png", alt: `${country.name} poverty data map` }],
    },
  };
}

export default async function CountryProfilePage({ params }: PageProps) {
  const [data, datasetsWithSlugs] = await Promise.all([
    getCountryPageData(params.slug),
    getAllDatasetsWithSlugs(),
  ]);
  if (!data) notFound();

  const { country, observations, peers, allCountries, allObservations } = data;
  const obsByKey = new Map(observations.map((o) => [o.indicatorKey, o]));

  // Compute subregion averages and Africa ranks for contextual copy
  const regionMembers = new Set(
    allCountries.filter((c) => c.region === country.region).map((c) => c.iso3)
  );
  const regionBuckets = new Map<string, number[]>();
  const africaBuckets = new Map<string, Array<{ iso3: string; value: number }>>();

  for (const o of allObservations) {
    if (regionMembers.has(o.countryIso3)) {
      const arr = regionBuckets.get(o.indicatorKey) ?? [];
      arr.push(o.value);
      regionBuckets.set(o.indicatorKey, arr);
    }
    const allArr = africaBuckets.get(o.indicatorKey) ?? [];
    allArr.push({ iso3: o.countryIso3, value: o.value });
    africaBuckets.set(o.indicatorKey, allArr);
  }

  const regionAverages = new Map<string, number>();
  for (const [key, vals] of Array.from(regionBuckets.entries())) {
    regionAverages.set(key, vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  const rankWithinAfrica = new Map<string, number>();
  const totalWithIndicator = new Map<string, number>();
  for (const [key, entries] of Array.from(africaBuckets.entries())) {
    const def = INDICATOR_MAP[key];
    const ascending = def?.direction === "lower_is_worse";
    entries.sort((a, b) => (ascending ? a.value - b.value : b.value - a.value));
    const idx = entries.findIndex((e) => e.iso3 === country.iso3);
    if (idx >= 0) rankWithinAfrica.set(key, idx + 1);
    totalWithIndicator.set(key, entries.length);
  }

  const executiveSummary = buildCountryExecutiveSummary(
    country,
    observations,
    regionAverages,
    totalWithIndicator,
    rankWithinAfrica
  );

  // Build peer table lookup
  const obsByIso = new Map<string, Map<string, number>>();
  for (const o of allObservations) {
    if (!obsByIso.has(o.countryIso3)) obsByIso.set(o.countryIso3, new Map());
    obsByIso.get(o.countryIso3)!.set(o.indicatorKey, o.value);
  }

  const regionDatasets = datasetsWithSlugs.filter(
    (ds) => normalizeGeographicScope(ds.geographicScope) === country.region
  );

  const pageUrl = `${SITE_URL}/poverty-data/countries/${country.slug}`;
  const citation = buildCitation({
    title: `${country.name} Poverty, Health & Economic Indicators`,
    url: pageUrl,
    sourceOrg: "World Bank PIP & WDI (with WHO/UNICEF JMP, FAO, UN IGME)",
  });

  const csvColumns = [
    "Indicator",
    "Value",
    "Unit",
    "Year",
    "Type",
    "Region Avg",
    "Source Org",
    "Source URL",
  ];
  const csvRows = observations.map((o) => {
    const rAvg = regionAverages.get(o.indicatorKey);
    return [
      o.label,
      String(o.value),
      o.unit,
      String(o.year),
      o.isEstimate ? "Estimate" : "Survey",
      rAvg !== undefined ? rAvg.toFixed(1) : "",
      o.sourceOrg,
      o.sourceUrl,
    ];
  });

  const faqs: Array<{ q: string; a: string }> = [];
  const p3 = obsByKey.get("poverty_300_2021ppp");
  if (p3) {
    faqs.push({
      q: `What is the extreme poverty rate in ${country.name}?`,
      a: `According to ${p3.sourceOrg}, ${p3.value.toFixed(1)}% of ${country.name}'s population lives below $3.00 per day at 2021 PPP (${p3.year}, ${p3.isEstimate ? "modeled nowcast" : "household survey"}).`,
    });
  }
  const water = obsByKey.get("basic_water");
  if (water) {
    faqs.push({
      q: `What percentage of people in ${country.name} have basic drinking water access?`,
      a: `Approximately ${water.value.toFixed(1)}% of residents in ${country.name} use at least basic drinking water services (${water.year}, ${water.sourceOrg}).`,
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
            name: country.region,
            item: `${SITE_URL}/poverty-data/regions/${getRegionSlug(country.region)}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: country.name,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Dataset",
        name: `${country.name} Poverty, Health & Economic Indicators`,
        description: executiveSummary,
        url: pageUrl,
        spatialCoverage: { "@type": "Place", name: country.name },
        creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        isBasedOn: ["https://pip.worldbank.org/", "https://data.worldbank.org/"],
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
        <Link href={`/poverty-data/regions/${getRegionSlug(country.region)}`}>
          {country.region}
        </Link>
        <span>/</span>
        <span>{country.name}</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.kicker}>
          {country.region} · ISO {country.iso3}
        </span>
        <h1 className={styles.title}>
          {country.name} Poverty, Health &amp; Economic Profile
        </h1>
        <p className={styles.summary}>{executiveSummary}</p>

        <div className={styles.heroActions}>
          <Link
            href={`/poverty-data/map?view=countries&country=${encodeURIComponent(country.iso3)}`}
            className={styles.primaryBtn}
          >
            Focus {country.name} on Map →
          </Link>
          {observations.length > 0 && (
            <CsvDownloadButton
              filename={`${country.slug}-poverty-health-indicators.csv`}
              columns={csvColumns}
              rows={csvRows}
              label="Download Country CSV"
              className={styles.secondaryBtn}
            />
          )}
          <Link
            href={`/poverty-data/regions/${getRegionSlug(country.region)}`}
            className={styles.secondaryBtn}
          >
            {country.region} Brief
          </Link>
        </div>

        <div className={styles.metaRow}>
          {country.population && (
            <span>Population: {formatCompactNumber(country.population)}</span>
          )}
          {country.gdpPerCapita && (
            <span>
              GDP/capita: $
              {Math.round(country.gdpPerCapita).toLocaleString("en-US")}
            </span>
          )}
          <span>{observations.length} verified indicators</span>
        </div>
      </header>

      {/* Headline KPIs */}
      <section className={styles.kpiGrid} aria-label="Headline indicators">
        {HEADLINE_KEYS.map((key) => {
          const obs = obsByKey.get(key);
          const def = INDICATOR_MAP[key];
          if (!def) return null;
          return (
            <div key={key} className={styles.kpiCard}>
              <span className={styles.kpiLabel}>{def.shortLabel}</span>
              <span className={styles.kpiValue}>
                {obs ? formatIndicatorValue(obs.value, key) : "—"}
              </span>
              <div className={styles.kpiMeta}>
                {obs ? (
                  <>
                    <span
                      className={
                        obs.isEstimate ? styles.badgeEstimate : styles.badgeSurvey
                      }
                    >
                      {obs.isEstimate ? "Estimate" : "Survey"} · {obs.year}
                    </span>
                    <span>{obs.sourceOrg}</span>
                  </>
                ) : (
                  <span>No reported value yet</span>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Full Indicator Breakdown Tables */}
      {GROUP_SECTIONS.map((group) => {
        const rows = group.keys
          .map((key) => obsByKey.get(key))
          .filter((o): o is NonNullable<typeof o> => Boolean(o));
        if (rows.length === 0) return null;

        return (
          <section key={group.title} className={styles.section}>
            <h2 className={styles.sectionTitle}>{group.title}</h2>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Indicator</th>
                    <th>{country.name}</th>
                    <th>{country.region} Avg</th>
                    <th>Year / Type</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((obs) => {
                    const rAvg = regionAverages.get(obs.indicatorKey);
                    return (
                      <tr key={obs.id}>
                        <td>
                          <strong>{obs.label}</strong>
                        </td>
                        <td>
                          <strong>
                            {formatIndicatorValue(obs.value, obs.indicatorKey)}
                          </strong>
                        </td>
                        <td>
                          {rAvg !== undefined
                            ? formatIndicatorValue(rAvg, obs.indicatorKey)
                            : "—"}
                        </td>
                        <td>
                          <span
                            className={
                              obs.isEstimate
                                ? styles.badgeEstimate
                                : styles.badgeSurvey
                            }
                          >
                            {obs.isEstimate ? "Estimate" : "Survey"} · {obs.year}
                          </span>
                        </td>
                        <td>
                          <a
                            href={obs.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.tableLink}
                          >
                            {obs.sourceOrg} ↗
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      {/* Regional Peer Comparison */}
      {peers.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Compare {country.name} with {country.region} Peers
          </h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Country</th>
                  <th>$3.00/day</th>
                  <th>Multidim.</th>
                  <th>Under-5 Mort.</th>
                  <th>Basic Water</th>
                  <th>Electricity</th>
                </tr>
              </thead>
              <tbody>
                {[country, ...peers.slice(0, 5)].map((peer) => {
                  const m = obsByIso.get(peer.iso3);
                  const isSelf = peer.iso3 === country.iso3;
                  const cell = (k: string) =>
                    m?.get(k) !== undefined
                      ? formatIndicatorValue(m.get(k)!, k)
                      : "—";
                  return (
                    <tr
                      key={peer.iso3}
                      style={isSelf ? { background: "#f7f4e6" } : undefined}
                    >
                      <td>
                        {isSelf ? (
                          <strong>{peer.name} (current)</strong>
                        ) : (
                          <Link
                            href={`/poverty-data/countries/${peer.slug}`}
                            className={styles.tableLink}
                          >
                            {peer.name}
                          </Link>
                        )}
                      </td>
                      <td>{cell("poverty_300_2021ppp")}</td>
                      <td>{cell("mpm_headcount")}</td>
                      <td>{cell("u5_mortality")}</td>
                      <td>{cell("basic_water")}</td>
                      <td>{cell("electricity_access")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Frequently Asked Questions about {country.name}
          </h2>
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

      {/* Citation Box */}
      <section className={styles.section}>
        <div className={styles.citationBox}>
          <strong style={{ fontSize: "13px", color: "#4a4235" }}>
            How to Cite This Profile
          </strong>
          <p className={styles.citationText}>{citation}</p>
          <CopyCitationButton text={citation} className={styles.secondaryBtn} />
        </div>
      </section>

      {regionDatasets.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Regional Research Reports ({country.region})
          </h2>
          <div className={styles.cardGrid}>
            {regionDatasets.slice(0, 4).map((ds) => (
              <Link
                key={ds.id}
                href={`/poverty-data/datasets/${ds.slug}`}
                className={styles.card}
              >
                <span className={styles.cardTag}>
                  {formatDataTypeLabel(ds.dataType)}
                </span>
                <h3>{ds.title}</h3>
                {ds.description && <p>{ds.description}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Explore Topics</h2>
        <div className={styles.pillRow}>
          {TOPIC_PAGES.map((t) => (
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

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Reflect &amp; Act with Our Virtue</h2>
        <div className={styles.cardGrid}>
          {RELATED_VIRTUE_READINGS.slice(0, 3).map((item) => (
            <Link key={item.href} href={item.href} className={styles.card}>
              <span className={styles.cardTag}>{item.kind}</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
