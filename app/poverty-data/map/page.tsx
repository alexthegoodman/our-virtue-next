"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  Database,
  GlobeHemisphereEast,
} from "@phosphor-icons/react";
import PovertyMap from "@/components/poverty-data/PovertyMap";
import {
  normalizeGeographicScope,
  PovertyMapRecord,
} from "@/lib/povertyMapData";
import styles from "./page.module.css";

export default function PovertyMapPage() {
  const [povertyData, setPovertyData] = useState<PovertyMapRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/poverty-data?noPagination=true");
        if (!response.ok) {
          throw new Error("Failed to load poverty data sources.");
        }
        const json = await response.json();
        setPovertyData(json.data || []);
      } catch (err) {
        console.error("Error fetching poverty data:", err);
        setError("Unable to load poverty data right now. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  const totalDataSources = povertyData.length;
  const verifiedSources = povertyData.filter((s) => s.isVerified).length;
  const uniqueRegions = new Set(
    povertyData.map(
      (s) => normalizeGeographicScope(s.geographicScope) || s.geographicScope
    )
  ).size;

  return (
    <div className={styles.container}>
      {/* Compact Editorial Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          {/* <Link href="/poverty-data" className={styles.backLink}>
            <ArrowLeft size={15} />
            Back to Poverty Data Repository
          </Link> */}
          <h1 className={styles.title}>Africa Regional Poverty Map</h1>
          <p className={styles.subtitle}>
            Explore crowdsourced poverty, health, agricultural, and economic
            indicators across Africa&apos;s five subregions. Click any shaded
            region—or the continental pills—to inspect complete data tables and
            sources.
          </p>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.statChips}>
            <div className={styles.statChip}>
              <Database size={16} />
              <span className={styles.statValue}>{totalDataSources}</span>
              <span className={styles.statLabel}>Sources</span>
            </div>
            <div className={styles.statChip}>
              <GlobeHemisphereEast size={16} />
              <span className={styles.statValue}>{uniqueRegions}</span>
              <span className={styles.statLabel}>Regions</span>
            </div>
            <div className={styles.statChip}>
              <CheckCircle size={16} weight="fill" className={styles.verifiedIcon} />
              <span className={styles.statValue}>{verifiedSources}</span>
              <span className={styles.statLabel}>Verified</span>
            </div>
          </div>

          <Link href="/poverty-data" className={styles.contributeHeaderBtn}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M8 3v10M3 8h10" />
            </svg>
            Contribute Data
          </Link>
        </div>
      </header>

      {/* Interactive Choropleth Map */}
      <section className={styles.mapSection} aria-label="Interactive poverty map">
        {isLoading ? (
          <div className={styles.loading}>
            <div className={styles.loadingSpinner} />
            <p>Loading poverty data...</p>
          </div>
        ) : error ? (
          <div className={styles.noData}>
            <h3>Could Not Load Map Data</h3>
            <p>{error}</p>
          </div>
        ) : povertyData.length > 0 ? (
          <PovertyMap data={povertyData} />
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

      {/* How to Use */}
      <section className={styles.instructions}>
        <h2>How to Explore the Map</h2>
        <div className={styles.instructionGrid}>
          <div className={styles.instructionItem}>
            <div className={styles.instructionIcon}>1</div>
            <div>
              <h3>Read Regional Shading</h3>
              <p>
                Each African subregion is shaded by its peak priority score or
                total dataset count. Switch between <strong>Severity</strong>{" "}
                and <strong>Source Count</strong> anytime above the map.
              </p>
            </div>
          </div>
          <div className={styles.instructionItem}>
            <div className={styles.instructionIcon}>2</div>
            <div>
              <h3>Filter Topics &amp; Broader Reports</h3>
              <p>
                Narrow the map by topic—Health &amp; Mortality, Poverty &amp;
                Agriculture, or Economy &amp; Enterprise—and use the dedicated
                pills to inspect <strong>Continental Africa</strong> and{" "}
                <strong>Sub-Saharan Africa</strong> analyses.
              </p>
            </div>
          </div>
          <div className={styles.instructionItem}>
            <div className={styles.instructionIcon}>3</div>
            <div>
              <h3>Inspect Full Tables &amp; Export</h3>
              <p>
                Click any region to open its full source panel with complete
                data tables, verification status, original attribution links,
                and one-click CSV downloads.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className={styles.cta}>
        <h2>Help Keep This Data Accurate</h2>
        <p>
          Contribute verified regional datasets with proper attribution so
          readers can better understand the challenges facing communities across
          Africa.
        </p>
        <div className={styles.ctaButtons}>
          <Link href="/poverty-data" className={styles.primaryButton}>
            Add Data Source
          </Link>
          <Link href="/poverty-data" className={styles.secondaryButton}>
            Browse All Data
          </Link>
        </div>
      </section>
    </div>
  );
}
