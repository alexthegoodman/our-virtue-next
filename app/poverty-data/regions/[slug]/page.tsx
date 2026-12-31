import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import CsvDownloadButton from "@/components/poverty-data/CsvDownloadButton";
import {
  formatCompactNumber,
  formatIndicatorValue,
  RELATED_VIRTUE_READINGS,
} from "@/lib/povertyIndicators";
import {
  formatDataTypeLabel,
  normalizeGeographicScope,
  REGION_META,
} from "@/lib/povertyMapData";
import {
  REGION_BY_SLUG,
  REGION_PAGES,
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
  const def = REGION_BY_SLUG[params.slug];
  if (!def) return {};

  return {
    title: `${def.name} Poverty, Health & Enterprise Data`,
    description: def.intro,
    alternates: {
      canonical: `/poverty-data/regions/${def.slug}`,
    },
    openGraph: {
      title: `${def.name} Poverty & Indicator Brief | ${SITE_NAME}`,
      description: def.intro,
      url: `/poverty-data/regions/${def.slug}`,
      images: [{ url: "/geo/map2.png", alt: `${def.name} poverty map` }],
    },
  };
}

export default async function RegionProfilePage({ params }: PageProps) {
  const def = REGION_BY_SLUG[params.slug];
  if (!def) notFound();

  const [payload, datasetsWithSlugs] = await Promise.all([
    getPovertyMapPayload(),
    getAllDatasetsWithSlugs(),
  ]);

  const members = payload.countries.filter((c) => {
    if (def.name === "Continental Africa") return c.continent === "Africa";
    if (def.name === "Sub-Saharan Africa") return c.isSubSaharan;
    return c.region === def.name;
  });

  const obsByCountry = new Map<string, Map<string, number>>();
  for (const o of payload.observations) {
    if (!obsByCountry.has(o.countryIso3)) obsByCountry.set(o.countryIso3, new Map());
    obsByCountry.get(o.countryIso3)!.set(o.indicatorKey, o.value);
  }

  const avgOf = (key: string) => {
    const vals = members
      .map((c) => obsByCountry.get(c.iso3)?.get(key))
      .filter((v): v is number => v !== undefined);
    if (vals.length === 0) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  const totalPop = members.reduce((sum, c) => sum + (c.population ?? 0), 0);
  const kpis = [
    { key: "poverty_300_2021ppp", label: "Avg $3.00/day Poverty" },
    { key: "mpm_headcount", label: "Avg Multidim. Poverty" },
    { key: "u5_mortality", label: "Avg Under-5 Mortality" },
    { key: "basic_water", label: "Avg Clean Water Access" },
    { key: "undernourishment", label: "Avg Undernourished" },
    { key: "electricity_access", label: "Avg Electricity Access" },
  ].map((k) => ({ ...k, value: avgOf(k.key) }));

  const regionDatasets = datasetsWithSlugs.filter((ds) => {
    const norm = normalizeGeographicScope(ds.geographicScope);
    if (def.name === "Continental Africa") {
      return norm === "Continental Africa" || norm === "Sub-Saharan Africa";
    }
    return norm === def.name;
  });

  const csvColumns = [
    "Country",
    "ISO3",
    "Subregion",
    "$3.00/day Poverty (%)",
    "Multidim. Poverty (%)",
    "Under-5 Mortality (per 1,000)",
    "Clean Water (%)",
    "Undernourished (%)",
    "Electricity (%)",
    "Internet (%)",
  ];
  const sortedMembers = [...members].sort((a, b) => {
    const av = obsByCountry.get(a.iso3)?.get("poverty_300_2021ppp") ?? -1;
    const bv = obsByCountry.get(b.iso3)?.get("poverty_300_2021ppp") ?? -1;
    return bv - av;
  });
  const csvRows = sortedMembers.map((c) => {
    const m = obsByCountry.get(c.iso3);
    const fmt = (k: string) =>
      m?.get(k) !== undefined ? m.get(k)!.toFixed(1) : "";
    return [
      c.name,
      c.iso3,
      c.region,
      fmt("poverty_300_2021ppp"),
      fmt("mpm_headcount"),
      fmt("u5_mortality"),
      fmt("basic_water"),
      fmt("undernourishment"),
      fmt("electricity_access"),
      fmt("internet_users"),
    ];
  });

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
            name: def.name,
            item: `${SITE_URL}/poverty-data/regions/${def.slug}`,
          },
        ],
      },
      {
        "@type": "Dataset",
        name: def.headline,
        description: def.intro,
        url: `${SITE_URL}/poverty-data/regions/${def.slug}`,
        spatialCoverage: { "@type": "Place", name: def.name },
        creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        isBasedOn: ["https://pip.worldbank.org/", "https://data.worldbank.org/"],
      },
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
        <span>{def.name}</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.kicker}>Regional Brief</span>
        <h1 className={styles.title}>{def.headline}</h1>
        <p className={styles.summary}>{def.intro}</p>
        <div className={styles.heroActions}>
          <Link
            href={`/poverty-data/map?view=regions&region=${encodeURIComponent(def.name)}`}
            className={styles.primaryBtn}
          >
            Open on Interactive Map →
          </Link>
          <CsvDownloadButton
            filename={`${def.slug}-poverty-indicators.csv`}
            columns={csvColumns}
            rows={csvRows}
            label="Download Region CSV"
            className={styles.secondaryBtn}
          />
        </div>
        <div className={styles.metaRow}>
          <span>{members.length} countries &amp; territories</span>
          {totalPop > 0 && (
            <span>Approx. {formatCompactNumber(totalPop)} people</span>
          )}
          <span>{regionDatasets.length} regional research reports</span>
          <span>{REGION_META[def.name].description}</span>
        </div>
      </header>

      <section className={styles.kpiGrid} aria-label="Regional averages">
        {kpis.map((kpi) => (
          <div key={kpi.key} className={styles.kpiCard}>
            <span className={styles.kpiLabel}>{kpi.label}</span>
            <span className={styles.kpiValue}>
              {kpi.value !== null
                ? formatIndicatorValue(kpi.value, kpi.key)
                : "—"}
            </span>
            <span className={styles.kpiMeta}>Unweighted country avg</span>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Countries in {def.name}</h2>
        <p className={styles.sectionSubtitle}>
          Sorted by extreme poverty rate ($3.00/day, 2021 PPP). Click any
          country to view its complete indicator profile, source citations, and
          peer comparison.
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Country</th>
                <th>$3.00/day</th>
                <th>Multidim.</th>
                <th>Under-5 Mort.</th>
                <th>Basic Water</th>
                <th>Undernourished</th>
                <th>Electricity</th>
                <th>Internet</th>
              </tr>
            </thead>
            <tbody>
              {sortedMembers.map((c) => {
                const m = obsByCountry.get(c.iso3);
                const cell = (k: string) =>
                  m?.get(k) !== undefined
                    ? formatIndicatorValue(m.get(k)!, k)
                    : "—";
                return (
                  <tr key={c.iso3}>
                    <td>
                      <Link
                        href={`/poverty-data/countries/${c.slug}`}
                        className={styles.tableLink}
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td>{cell("poverty_300_2021ppp")}</td>
                    <td>{cell("mpm_headcount")}</td>
                    <td>{cell("u5_mortality")}</td>
                    <td>{cell("basic_water")}</td>
                    <td>{cell("undernourishment")}</td>
                    <td>{cell("electricity_access")}</td>
                    <td>{cell("internet_users")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {regionDatasets.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Verified Datasets &amp; Reports for {def.name}
          </h2>
          <div className={styles.cardGrid}>
            {regionDatasets.map((ds) => (
              <Link
                key={ds.id}
                href={`/poverty-data/datasets/${ds.slug}`}
                className={styles.card}
              >
                <span className={styles.cardTag}>
                  {formatDataTypeLabel(ds.dataType)}
                  {ds.timeRange ? ` · ${ds.timeRange}` : ""}
                </span>
                <h3>{ds.title}</h3>
                {ds.description && <p>{ds.description}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Explore by Topic</h2>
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
        <h2 className={styles.sectionTitle}>Other African Regions</h2>
        <div className={styles.pillRow}>
          {REGION_PAGES.filter((r) => r.slug !== def.slug).map((r) => (
            <Link
              key={r.slug}
              href={`/poverty-data/regions/${r.slug}`}
              className={styles.pillLink}
            >
              {r.name}
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Reflections &amp; Action</h2>
        <div className={styles.cardGrid}>
          {RELATED_VIRTUE_READINGS.slice(0, 4).map((item) => (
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
