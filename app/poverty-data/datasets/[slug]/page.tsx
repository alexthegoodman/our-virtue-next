import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import CopyCitationButton from "@/components/poverty-data/CopyCitationButton";
import CsvDownloadButton from "@/components/poverty-data/CsvDownloadButton";
import { RELATED_VIRTUE_READINGS } from "@/lib/povertyIndicators";
import {
  formatDataTypeLabel,
  normalizeGeographicScope,
  parseDataTable,
} from "@/lib/povertyMapData";
import {
  buildCitation,
  getRegionSlug,
  passesDatasetIndexGate,
} from "@/lib/povertyPseo";
import {
  getAllDatasetsWithSlugs,
  getDatasetBySlug,
} from "@/lib/povertyQueries";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import styles from "@/components/poverty-data/PovertyPseo.module.css";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const dataset = await getDatasetBySlug(params.slug);
  if (!dataset) return {};

  const indexable = passesDatasetIndexGate(dataset);
  const desc =
    dataset.description ||
    `Verified ${formatDataTypeLabel(dataset.dataType)} dataset covering ${dataset.geographicScope}.`;

  return {
    title: dataset.title,
    description: desc,
    alternates: {
      canonical: `/poverty-data/datasets/${dataset.slug}`,
    },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: `${dataset.title} | ${SITE_NAME}`,
      description: desc,
      url: `/poverty-data/datasets/${dataset.slug}`,
      images: [{ url: "/geo/map2.png", alt: dataset.title }],
    },
  };
}

export default async function DatasetDetailPage({ params }: PageProps) {
  const [dataset, allDatasets] = await Promise.all([
    getDatasetBySlug(params.slug),
    getAllDatasetsWithSlugs(),
  ]);
  if (!dataset) notFound();

  const table = parseDataTable(dataset.dataTable);
  const normalizedRegion = normalizeGeographicScope(dataset.geographicScope);
  const pageUrl = `${SITE_URL}/poverty-data/datasets/${dataset.slug}`;
  const citation = buildCitation({
    title: dataset.title,
    url: pageUrl,
    sourceOrg: dataset.sourceOrg,
    timeRange: dataset.timeRange,
  });

  const related = allDatasets
    .filter((d) => d.id !== dataset.id)
    .filter(
      (d) =>
        normalizeGeographicScope(d.geographicScope) === normalizedRegion ||
        d.dataType === dataset.dataType
    )
    .slice(0, 6);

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
            name: dataset.title,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Dataset",
        name: dataset.title,
        description: dataset.description || dataset.title,
        url: pageUrl,
        spatialCoverage: { "@type": "Place", name: dataset.geographicScope },
        temporalCoverage: dataset.timeRange || undefined,
        creator: dataset.sourceOrg
          ? { "@type": "Organization", name: dataset.sourceOrg }
          : { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        isBasedOn: dataset.sourceUrl,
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
        {normalizedRegion && (
          <>
            <span>/</span>
            <Link href={`/poverty-data/regions/${getRegionSlug(normalizedRegion)}`}>
              {normalizedRegion}
            </Link>
          </>
        )}
        <span>/</span>
        <span>Dataset</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.kicker}>
          {formatDataTypeLabel(dataset.dataType)}
          {dataset.isVerified ? " · Verified Source" : ""}
        </span>
        <h1 className={styles.title}>{dataset.title}</h1>
        {dataset.description && (
          <p className={styles.summary}>{dataset.description}</p>
        )}

        <div className={styles.heroActions}>
          <a
            href={dataset.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.primaryBtn}
          >
            View Original Source ↗
          </a>
          {table && (
            <CsvDownloadButton
              filename={`${dataset.slug}.csv`}
              columns={table.columns}
              rows={table.data}
              label="Download CSV"
              className={styles.secondaryBtn}
            />
          )}
          {normalizedRegion && (
            <Link
              href={`/poverty-data/map?view=regions&region=${encodeURIComponent(normalizedRegion)}`}
              className={styles.secondaryBtn}
            >
              Open Region on Map
            </Link>
          )}
        </div>

        <div className={styles.metaRow}>
          {dataset.sourceOrg && <span>Source: {dataset.sourceOrg}</span>}
          <span>Scope: {dataset.geographicScope}</span>
          {dataset.timeRange && <span>Period: {dataset.timeRange}</span>}
          {table && <span>{table.data.length} rows</span>}
        </div>
      </header>

      {table && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Full Data Table</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {table.columns.map((col, idx) => (
                    <th key={idx}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.data.map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {dataset.submissionNotes && (
        <section className={styles.section}>
          <div className={styles.noteBox}>
            <strong>Methodology &amp; Notes:</strong> {dataset.submissionNotes}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.citationBox}>
          <strong style={{ fontSize: "13px", color: "#4a4235" }}>
            How to Cite This Dataset
          </strong>
          <p className={styles.citationText}>{citation}</p>
          <CopyCitationButton text={citation} className={styles.secondaryBtn} />
        </div>
      </section>

      {related.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Related Datasets</h2>
          <div className={styles.cardGrid}>
            {related.map((ds) => (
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
