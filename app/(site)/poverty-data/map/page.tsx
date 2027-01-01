import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PovertyMap from "@/components/poverty-data/PovertyMap";
import { getPovertyMapPayload } from "@/lib/povertyQueries";
import {
  normalizeGeographicScope,
  SUBREGION_NAMES,
} from "@/lib/povertyMapData";
import {
  formatIndicatorValue,
  RELATED_VIRTUE_READINGS,
} from "@/lib/povertyIndicators";
import { getRegionSlug, TOPIC_PAGES } from "@/lib/povertyPseo";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import pseoStyles from "@/components/poverty-data/PovertyPseo.module.css";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function PovertyMapPage() {
  const { sources, countries, observations } = await getPovertyMapPayload();

  const totalDataSources = sources.length;
  const verifiedSources = sources.filter((s) => s.isVerified).length;
  const uniqueRegions = new Set(
    sources.map(
      (s) => normalizeGeographicScope(s.geographicScope) || s.geographicScope
    )
  ).size;

  // Build SSR regional summary table so search crawlers see real quantitative numbers
  const obsByCountryAndKey = new Map<string, Map<string, number>>();
  for (const o of observations) {
    if (!obsByCountryAndKey.has(o.countryIso3)) {
      obsByCountryAndKey.set(o.countryIso3, new Map());
    }
    obsByCountryAndKey.get(o.countryIso3)!.set(o.indicatorKey, o.value);
  }

  const regionalStats = SUBREGION_NAMES.map((region) => {
    const members = countries.filter((c) => c.region === region);
    const avg = (key: string) => {
      const vals = members
        .map((c) => obsByCountryAndKey.get(c.iso3)?.get(key))
        .filter((v): v is number => v !== undefined);
      if (vals.length === 0) return null;
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    };
    const regionSources = sources.filter(
      (s) => normalizeGeographicScope(s.geographicScope) === region
    ).length;

    return {
      region,
      countryCount: members.length,
      sourceCount: regionSources,
      poverty300: avg("poverty_300_2021ppp"),
      mpm: avg("mpm_headcount"),
      u5: avg("u5_mortality"),
      water: avg("basic_water"),
      undernourished: avg("undernourishment"),
      electricity: avg("electricity_access"),
    };
  });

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
            name: "Poverty Data",
            item: `${SITE_URL}/poverty-data`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Interactive Poverty Map",
            item: `${SITE_URL}/poverty-data/map`,
          },
        ],
      },
      {
        "@type": "DataCatalog",
        "@id": `${SITE_URL}/poverty-data/map#catalog`,
        name: "Our Virtue Interactive Poverty Map & Indicator Catalog",
        description:
          "Country-level and regional poverty, multidimensional deprivation, health, clean water, food security, and enterprise indicators compiled from World Bank PIP, World Bank WDI, WHO/UNICEF JMP, FAO, AfDB, IFC, and IMF.",
        url: `${SITE_URL}/poverty-data/map`,
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
        spatialCoverage: {
          "@type": "Place",
          name: "Africa",
        },
        dataset: [
          {
            "@type": "Dataset",
            name: "World Bank PIP & WDI Country Poverty Indicators (2021 PPP)",
            description: `${observations.length} country-level observations across ${countries.length} African countries and territories.`,
            isBasedOn: "https://pip.worldbank.org/",
          },
        ],
      },
    ],
  };

  return (
    <div className={styles.container}>
      <JsonLd data={jsonLd} />

      {/* Compact Editorial Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Africa Poverty &amp; Indicator Map</h1>
          <p className={styles.subtitle}>
            Toggle between <strong>country-level</strong> World Bank indicators
            ($3.00/day extreme poverty at 2021 PPP, multidimensional poverty,
            mortality, clean water, food security, and electricity) and{" "}
            <strong>regional research reports</strong>. Click any country or
            region for full data tables, sources, and CSV exports.
          </p>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.statChips}>
            <div className={styles.statChip}>
              <span className={styles.statValue}>{countries.length}</span>
              <span className={styles.statLabel}>Countries</span>
            </div>
            <div className={styles.statChip}>
              <span className={styles.statValue}>{observations.length}</span>
              <span className={styles.statLabel}>Data Points</span>
            </div>
            <div className={styles.statChip}>
              <span className={styles.statValue}>{totalDataSources}</span>
              <span className={styles.statLabel}>
                Sources ({verifiedSources} verified · {uniqueRegions} regions)
              </span>
            </div>
          </div>

          <Link href="/poverty-data" className={styles.contributeHeaderBtn}>
            + Contribute Data
          </Link>
        </div>
      </header>

      {/* Interactive Choropleth Map */}
      <section className={styles.mapSection} aria-label="Interactive poverty map">
        {sources.length > 0 || observations.length > 0 ? (
          <PovertyMap
            data={sources}
            countries={countries}
            observations={observations}
          />
        ) : (
          <div className={styles.noData}>
            <h3>No Data Available</h3>
            <p>No poverty data sources found yet. Be the first to contribute!</p>
            <Link href="/poverty-data" className={styles.primaryButton}>
              Contribute Data Source
            </Link>
          </div>
        )}
      </section>

      {/* SSR Regional Benchmark Table (Crawlable HTML + Immediate Reference) */}
      {regionalStats.some((r) => r.poverty300 !== null || r.u5 !== null) && (
        <section className={styles.benchmarkSection} aria-labelledby="benchmark-heading">
          <div className={styles.sectionHead}>
            <h2 id="benchmark-heading">Subregional Snapshot (Unweighted Country Averages)</h2>
            <p>
              Compiled from the latest available World Bank WDI, World Bank PIP
              (2021 PPP), WHO/UNICEF JMP, UN IGME, and FAO observations. Open
              any region on the map for country-by-country figures and source
              citations.
            </p>
          </div>

          <div className={styles.benchmarkTableWrap}>
            <table className={styles.benchmarkTable}>
              <thead>
                <tr>
                  <th>Subregion</th>
                  <th>Countries</th>
                  <th>$3.00/day Poverty</th>
                  <th>Multidim. Poverty</th>
                  <th>Under-5 Mortality</th>
                  <th>Basic Water</th>
                  <th>Undernourished</th>
                  <th>Electricity</th>
                  <th>Datasets</th>
                </tr>
              </thead>
              <tbody>
                {regionalStats.map((row) => (
                  <tr key={row.region}>
                    <td>
                      <Link
                        href={`/poverty-data/regions/${getRegionSlug(row.region)}`}
                        className={styles.regionTableLink}
                      >
                        {row.region}
                      </Link>
                    </td>
                    <td>{row.countryCount}</td>
                    <td>
                      {row.poverty300 !== null
                        ? formatIndicatorValue(row.poverty300, "poverty_300_2021ppp")
                        : "—"}
                    </td>
                    <td>
                      {row.mpm !== null
                        ? formatIndicatorValue(row.mpm, "mpm_headcount")
                        : "—"}
                    </td>
                    <td>
                      {row.u5 !== null
                        ? formatIndicatorValue(row.u5, "u5_mortality")
                        : "—"}
                    </td>
                    <td>
                      {row.water !== null
                        ? formatIndicatorValue(row.water, "basic_water")
                        : "—"}
                    </td>
                    <td>
                      {row.undernourished !== null
                        ? formatIndicatorValue(row.undernourished, "undernourishment")
                        : "—"}
                    </td>
                    <td>
                      {row.electricity !== null
                        ? formatIndicatorValue(row.electricity, "electricity_access")
                        : "—"}
                    </td>
                    <td>{row.sourceCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 20 }}>
            <div className={pseoStyles.pillRow}>
              {TOPIC_PAGES.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/poverty-data/topics/${topic.slug}`}
                  className={pseoStyles.pillLink}
                >
                  {topic.shortTitle} →
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How to Use */}
      <section className={styles.instructions}>
        <h2>How to Explore the Map</h2>
        <div className={styles.instructionGrid}>
          <div className={styles.instructionItem}>
            <div className={styles.instructionIcon}>1</div>
            <div>
              <h3>Switch Countries &amp; Regions</h3>
              <p>
                Use the <strong>Countries</strong> view to shade individual
                nations across 17 quantitative indicators, or switch to{" "}
                <strong>Regions</strong> to explore curated multi-table research
                reports by subregion.
              </p>
            </div>
          </div>
          <div className={styles.instructionItem}>
            <div className={styles.instructionIcon}>2</div>
            <div>
              <h3>Verify Survey vs. Estimate</h3>
              <p>
                Every country data point transparently flags whether it comes
                from an official household <strong>Survey</strong> or a modeled{" "}
                <strong>Estimate / Nowcast</strong>, alongside its reference
                year and direct attribution link.
              </p>
            </div>
          </div>
          <div className={styles.instructionItem}>
            <div className={styles.instructionIcon}>3</div>
            <div>
              <h3>Compare &amp; Export CSV</h3>
              <p>
                Click any country to see how it compares to its subregion
                average across poverty, health, WASH, literacy, energy, and
                agriculture—then export any table or country profile to CSV.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Woven-in Our Virtue Reflections (Poems & Essays) */}
      <section className={styles.readingsSection} aria-labelledby="readings-heading">
        <div className={styles.sectionHead}>
          <h2 id="readings-heading">Faith, Mercy &amp; Practical Action</h2>
          <p>
            Data helps us see clearly—not to overwhelm, but to love our
            neighbors wisely. Explore essays and poems from Our Virtue that
            connect these realities to generous, grounded action.
          </p>
        </div>

        <div className={styles.readingsGrid}>
          {RELATED_VIRTUE_READINGS.map((item) => (
            <Link key={item.href} href={item.href} className={styles.readingCard}>
              <span className={styles.readingKind}>{item.kind}</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className={styles.cta}>
        <h2>Help Keep This Data Accurate</h2>
        <p>
          Contribute verified regional or global datasets with proper
          attribution so readers, churches, and researchers can understand where
          the need—and local opportunity—is greatest.
        </p>
        <div className={styles.ctaButtons}>
          <Link href="/poverty-data" className={styles.primaryButton}>
            Add Data Source
          </Link>
          <Link href="/poverty-data" className={styles.secondaryButton}>
            Browse All Datasets
          </Link>
        </div>
      </section>
    </div>
  );
}
