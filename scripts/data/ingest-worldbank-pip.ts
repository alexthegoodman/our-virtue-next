import { PrismaClient } from "@prisma/client";
import { slugifyText } from "../../lib/povertyIndicators";

const prisma = new PrismaClient();

interface PipRow {
  country_code: string;
  country_name: string;
  reporting_year: number;
  survey_year: number | null;
  reporting_level: string;
  poverty_line: number;
  headcount: number | null;
  poverty_gap: number | null;
  gini: number | null;
  median: number | null;
}

async function fetchPipLine(
  iso3Set: Set<string>,
  povline: number
): Promise<PipRow[]> {
  const url = `https://api.worldbank.org/pip/v1/pip?country=all&year=2024&povline=${povline.toFixed(2)}&fill_gaps=true&ppp_version=2021&format=json`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) {
    throw new Error(`PIP API HTTP ${res.status} for povline ${povline}`);
  }
  const data = (await res.json()) as PipRow[];
  return Array.isArray(data)
    ? data.filter((r) => iso3Set.has(r.country_code))
    : [];
}

async function fetchPipLatestSurveys(
  iso3Set: Set<string>
): Promise<Map<string, PipRow>> {
  const map = new Map<string, PipRow>();
  const url = `https://api.worldbank.org/pip/v1/pip?country=all&povline=3.00&fill_gaps=false&ppp_version=2021&format=json`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    console.warn(`  [WARN] PIP surveys HTTP ${res.status}`);
    return map;
  }
  const rows = (await res.json()) as PipRow[];
  for (const row of rows) {
    if (!iso3Set.has(row.country_code)) continue;
    if (row.reporting_level !== "national" && map.has(row.country_code)) continue;
    const prev = map.get(row.country_code);
    if (!prev || row.reporting_year >= prev.reporting_year) {
      map.set(row.country_code, row);
    }
  }
  return map;
}

async function getSystemSubmitterId(): Promise<string> {
  const preferred = await prisma.user.findUnique({
    where: { email: "alexthegoodman@gmail.com" },
    select: { id: true },
  });
  if (preferred) return preferred.id;
  const fallback = await prisma.user.findFirst({ select: { id: true } });
  if (!fallback) throw new Error("No user found to attribute PovertyDataSource.");
  return fallback.id;
}

async function main() {
  console.log("📈 Fetching World Bank PIP (2021 PPP) poverty & Gini data...");

  const countries = await prisma.countryProfile.findMany({
    select: { iso3: true, name: true, region: true },
    orderBy: { name: "asc" },
  });

  const validSet = new Set(
    countries
      .map((c) => c.iso3)
      .filter((iso) => iso !== "ESH" && iso !== "SOL")
  );

  const [nowcast300, nowcast420, latestSurveys] = await Promise.all([
    fetchPipLine(validSet, 3.0),
    fetchPipLine(validSet, 4.2),
    fetchPipLatestSurveys(validSet),
  ]);

  // Existing survey observations from WDI so we don't overwrite real survey years with nowcasts
  const existing300 = new Set(
    (
      await prisma.indicatorObservation.findMany({
        where: { indicatorKey: "poverty_300_2021ppp" },
        select: { countryIso3: true },
      })
    ).map((r) => r.countryIso3)
  );
  const existing420 = new Set(
    (
      await prisma.indicatorObservation.findMany({
        where: { indicatorKey: "poverty_420_2021ppp" },
        select: { countryIso3: true },
      })
    ).map((r) => r.countryIso3)
  );

  let backfilled300 = 0;
  let backfilled420 = 0;
  let giniCount = 0;

  // Backfill $3.00/day nowcasts where no survey value was returned by WDI
  for (const row of nowcast300) {
    if (row.headcount === null || row.headcount === undefined) continue;
    if (existing300.has(row.country_code)) continue;
    await prisma.indicatorObservation.upsert({
      where: {
        countryIso3_indicatorKey: {
          countryIso3: row.country_code,
          indicatorKey: "poverty_300_2021ppp",
        },
      },
      update: {
        value: Number((row.headcount * 100).toFixed(1)),
        year: row.reporting_year,
        isEstimate: row.survey_year === null,
        sourceOrg: "World Bank PIP",
        sourceUrl: "https://pip.worldbank.org/",
        sourceCode: "PIP_300_2021PPP",
        fetchedAt: new Date(),
      },
      create: {
        countryIso3: row.country_code,
        indicatorKey: "poverty_300_2021ppp",
        label: "Extreme Poverty ($3.00/day, 2021 PPP)",
        category: "poverty_ag",
        value: Number((row.headcount * 100).toFixed(1)),
        unit: "%",
        year: row.reporting_year,
        isEstimate: row.survey_year === null,
        sourceOrg: "World Bank PIP",
        sourceUrl: "https://pip.worldbank.org/",
        sourceCode: "PIP_300_2021PPP",
        fetchedAt: new Date(),
      },
    });
    backfilled300 += 1;
  }

  // Backfill $4.20/day nowcasts where missing
  for (const row of nowcast420) {
    if (row.headcount === null || row.headcount === undefined) continue;
    if (existing420.has(row.country_code)) continue;
    await prisma.indicatorObservation.upsert({
      where: {
        countryIso3_indicatorKey: {
          countryIso3: row.country_code,
          indicatorKey: "poverty_420_2021ppp",
        },
      },
      update: {
        value: Number((row.headcount * 100).toFixed(1)),
        year: row.reporting_year,
        isEstimate: row.survey_year === null,
        sourceOrg: "World Bank PIP",
        sourceUrl: "https://pip.worldbank.org/",
        sourceCode: "PIP_420_2021PPP",
        fetchedAt: new Date(),
      },
      create: {
        countryIso3: row.country_code,
        indicatorKey: "poverty_420_2021ppp",
        label: "Poverty Rate ($4.20/day, 2021 PPP)",
        category: "poverty_ag",
        value: Number((row.headcount * 100).toFixed(1)),
        unit: "%",
        year: row.reporting_year,
        isEstimate: row.survey_year === null,
        sourceOrg: "World Bank PIP",
        sourceUrl: "https://pip.worldbank.org/",
        sourceCode: "PIP_420_2021PPP",
        fetchedAt: new Date(),
      },
    });
    backfilled420 += 1;
  }

  // Gini index from latest official household surveys
  for (const [iso3, row] of Array.from(latestSurveys.entries())) {
    if (row.gini === null || row.gini === undefined) continue;
    await prisma.indicatorObservation.upsert({
      where: {
        countryIso3_indicatorKey: {
          countryIso3: iso3,
          indicatorKey: "gini_index",
        },
      },
      update: {
        value: Number((row.gini * 100).toFixed(1)),
        year: row.reporting_year,
        isEstimate: false,
        sourceOrg: "World Bank PIP",
        sourceUrl: "https://pip.worldbank.org/",
        sourceCode: "PIP_GINI",
        fetchedAt: new Date(),
      },
      create: {
        countryIso3: iso3,
        indicatorKey: "gini_index",
        label: "Income Inequality (Gini Index)",
        category: "economy",
        value: Number((row.gini * 100).toFixed(1)),
        unit: "index",
        year: row.reporting_year,
        isEstimate: false,
        sourceOrg: "World Bank PIP",
        sourceUrl: "https://pip.worldbank.org/",
        sourceCode: "PIP_GINI",
        fetchedAt: new Date(),
      },
    });
    giniCount += 1;
  }

  console.log(
    `✅ PIP backfill complete: +${backfilled300} $3.00/day, +${backfilled420} $4.20/day, ${giniCount} Gini survey observations.`
  );

  // Also fetch official World Bank PIP regional aggregates (AFE, AFW, SSF)
  const regionalAggRows: string[][] = [];
  for (const [code, label] of [
    ["SSF", "Sub-Saharan Africa"],
    ["AFE", "Eastern & Southern Africa"],
    ["AFW", "Western & Central Africa"],
    ["WLD", "World Benchmark"],
  ]) {
    try {
      const res3 = await fetch(
        `https://api.worldbank.org/pip/v1/pip-grp?country=${code}&year=2024&povline=3.00&ppp_version=2021&format=json`,
        { signal: AbortSignal.timeout(15000) }
      );
      const res4 = await fetch(
        `https://api.worldbank.org/pip/v1/pip-grp?country=${code}&year=2024&povline=4.20&ppp_version=2021&format=json`,
        { signal: AbortSignal.timeout(15000) }
      );
      if (res3.ok && res4.ok) {
        const j3 = (await res3.json()) as Array<{ headcount?: number; pop_in_poverty?: number }>;
        const j4 = (await res4.json()) as Array<{ headcount?: number }>;
        const r3 = j3[0];
        const r4 = j4[0];
        if (r3?.headcount !== undefined) {
          regionalAggRows.push([
            label,
            `${(r3.headcount * 100).toFixed(1)}%`,
            r4?.headcount !== undefined ? `${(r4.headcount * 100).toFixed(1)}%` : "—",
            r3.pop_in_poverty
              ? `${(r3.pop_in_poverty / 1_000_000).toFixed(1)}M`
              : "—",
            "2024 (nowcast)",
          ]);
        }
      }
    } catch {
      // Skip optional aggregate row on timeout
    }
  }

  if (regionalAggRows.length > 0) {
    const submitterId = await getSystemSubmitterId();
    const title = "Sub-Saharan Africa vs. Global Extreme Poverty Aggregates (2021 PPP, 2024)";
    const slug = slugifyText(title);
    await prisma.povertyDataSource.upsert({
      where: { slug },
      update: {
        title,
        description:
          "Official World Bank Poverty and Inequality Platform (PIP) regional aggregates comparing Sub-Saharan Africa against the world benchmark using the 2021 PPP international poverty lines ($3.00/day and $4.20/day).",
        sourceUrl: "https://pip.worldbank.org/",
        sourceOrg: "World Bank PIP",
        dataTable: {
          columns: [
            "Region",
            "$3.00/day Headcount",
            "$4.20/day Headcount",
            "People Under $3.00/day",
            "Reference Year",
          ],
          data: regionalAggRows,
        },
        geographicScope: "Sub-Saharan Africa",
        timeRange: "2024 (2021 PPP)",
        dataType: "income_distribution",
        isVerified: true,
        isActive: true,
        submissionNotes:
          "Pulled from World Bank PIP pip-grp endpoint using 2021 PPP international lines.",
      },
      create: {
        slug,
        title,
        description:
          "Official World Bank Poverty and Inequality Platform (PIP) regional aggregates comparing Sub-Saharan Africa against the world benchmark using the 2021 PPP international poverty lines ($3.00/day and $4.20/day).",
        sourceUrl: "https://pip.worldbank.org/",
        sourceOrg: "World Bank PIP",
        dataTable: {
          columns: [
            "Region",
            "$3.00/day Headcount",
            "$4.20/day Headcount",
            "People Under $3.00/day",
            "Reference Year",
          ],
          data: regionalAggRows,
        },
        geographicScope: "Sub-Saharan Africa",
        timeRange: "2024 (2021 PPP)",
        dataType: "income_distribution",
        isVerified: true,
        isActive: true,
        submissionNotes:
          "Pulled from World Bank PIP pip-grp endpoint using 2021 PPP international lines.",
        submitterId,
      },
    });
    console.log(`✅ Upserted PIP regional aggregate benchmark (${regionalAggRows.length} rows).`);
  }

  console.log("🎉 World Bank PIP ingestion complete!");
}

main()
  .catch((err) => {
    console.error("❌ Failed ingest-worldbank-pip:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
