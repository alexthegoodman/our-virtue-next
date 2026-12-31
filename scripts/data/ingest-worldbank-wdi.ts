import { PrismaClient } from "@prisma/client";
import { INDICATOR_DEFINITIONS, slugifyText } from "../../lib/povertyIndicators";

const prisma = new PrismaClient();

// Indicators to pull from World Bank WDI API (Gini comes from PIP since WDI XML endpoint can error)
const WDI_INDICATORS = INDICATOR_DEFINITIONS.filter(
  (def) => def.key !== "gini_index" && def.sourceCode
);

interface WdiEntry {
  indicator: { id: string; value: string };
  country: { id: string; value: string };
  countryiso3code: string;
  date: string;
  value: number | null;
}

const MODELED_CODES = new Set([
  "SH.DYN.MORT",
  "SH.STA.MMRT",
  "SP.DYN.LE00.IN",
  "SH.H2O.BASW.ZS",
  "SH.STA.BASS.ZS",
  "SN.ITK.DEFC.ZS",
  "EG.ELC.ACCS.ZS",
]);

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

async function fetchWdiIndicator(
  iso3List: string[],
  code: string
): Promise<Map<string, { value: number; year: number }>> {
  const results = new Map<string, { value: number; year: number }>();

  for (const batch of chunk(iso3List, 25)) {
    const joined = batch.join(";");
    const url = `https://api.worldbank.org/v2/country/${joined}/indicator/${code}?format=json&mrnev=1&per_page=100`;
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(35000),
      });
      if (!res.ok) {
        console.warn(`  [WARN] WDI ${code} HTTP ${res.status} for batch`);
        continue;
      }
      const text = await res.text();
      if (!text.trim().startsWith("[")) {
        console.warn(`  [WARN] WDI ${code} returned non-JSON payload`);
        continue;
      }
      const json = JSON.parse(text) as [unknown, WdiEntry[] | null];
      const rows = Array.isArray(json[1]) ? json[1] : [];
      for (const row of rows) {
        const iso3 = row.countryiso3code || row.country?.id;
        if (!iso3 || row.value === null || row.value === undefined) continue;
        const year = Number.parseInt(row.date, 10);
        if (Number.isNaN(year)) continue;
        results.set(iso3, { value: Number(row.value), year });
      }
    } catch (err) {
      console.warn(`  [WARN] WDI ${code} fetch failed:`, (err as Error).message);
    }
  }

  return results;
}

async function getSystemSubmitterId(): Promise<string> {
  const preferred = await prisma.user.findUnique({
    where: { email: "alexthegoodman@gmail.com" },
    select: { id: true },
  });
  if (preferred) return preferred.id;

  const existingSystem = await prisma.user.findUnique({
    where: { email: "system@ourvirtue.org" },
    select: { id: true },
  });
  if (existingSystem) return existingSystem.id;

  const created = await prisma.user.create({
    data: {
      email: "system@ourvirtue.org",
      username: "system",
      password: null,
      isActive: false,
      isAdmin: true,
    },
    select: { id: true },
  });
  return created.id;
}

function avg(values: number[]): string {
  if (values.length === 0) return "—";
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return mean.toFixed(1);
}

async function main() {
  console.log("📊 Fetching live World Bank WDI indicators...");

  const countries = await prisma.countryProfile.findMany({
    select: { iso3: true, name: true, region: true, isSubSaharan: true },
    orderBy: { name: "asc" },
  });

  if (countries.length === 0) {
    throw new Error("No CountryProfile records found. Run ingest-africa-countries.ts first.");
  }

  // Filter out pseudo-ISO codes not recognized by World Bank API
  const validCodes = countries
    .map((c) => c.iso3)
    .filter((iso) => iso !== "ESH" && iso !== "SOL");

  // 1. Population + GDP per capita updates on CountryProfile
  const popMap = await fetchWdiIndicator(validCodes, "SP.POP.TOTL");
  const gdpMap = await fetchWdiIndicator(validCodes, "NY.GDP.PCAP.CD");

  for (const country of countries) {
    const pop = popMap.get(country.iso3)?.value ?? null;
    const gdp = gdpMap.get(country.iso3)?.value ?? null;
    if (pop !== null || gdp !== null) {
      await prisma.countryProfile.update({
        where: { iso3: country.iso3 },
        data: {
          ...(pop !== null ? { population: pop } : {}),
          ...(gdp !== null ? { gdpPerCapita: gdp } : {}),
          dataUpdatedAt: new Date(),
        },
      });
    }
  }
  console.log(`✅ Updated population (${popMap.size}) and GDP/capita (${gdpMap.size}) on CountryProfile.`);

  // 2. All core indicators into IndicatorObservation
  let totalUpserted = 0;
  for (const def of WDI_INDICATORS) {
    const map = await fetchWdiIndicator(validCodes, def.sourceCode);
    let count = 0;
    for (const [iso3, obs] of Array.from(map.entries())) {
      await prisma.indicatorObservation.upsert({
        where: {
          countryIso3_indicatorKey: {
            countryIso3: iso3,
            indicatorKey: def.key,
          },
        },
        update: {
          label: def.label,
          category: def.category,
          value: obs.value,
          unit: def.unit,
          year: obs.year,
          isEstimate: MODELED_CODES.has(def.sourceCode),
          sourceOrg: def.sourceOrg,
          sourceUrl: def.sourceUrl,
          sourceCode: def.sourceCode,
          fetchedAt: new Date(),
        },
        create: {
          countryIso3: iso3,
          indicatorKey: def.key,
          label: def.label,
          category: def.category,
          value: obs.value,
          unit: def.unit,
          year: obs.year,
          isEstimate: MODELED_CODES.has(def.sourceCode),
          sourceOrg: def.sourceOrg,
          sourceUrl: def.sourceUrl,
          sourceCode: def.sourceCode,
          fetchedAt: new Date(),
        },
      });
      count += 1;
    }
    totalUpserted += count;
    console.log(`  • ${def.key} (${def.sourceCode}): ${count} countries`);
  }

  console.log(`✅ Upserted ${totalUpserted} WDI IndicatorObservation records.`);

  // 3. Generate verified regional PovertyDataSource tables from live WDI observations
  const submitterId = await getSystemSubmitterId();
  const allObs = await prisma.indicatorObservation.findMany({
    select: { countryIso3: true, indicatorKey: true, value: true, year: true },
  });

  const byCountry = new Map<string, Map<string, { value: number; year: number }>>();
  for (const o of allObs) {
    if (!byCountry.has(o.countryIso3)) byCountry.set(o.countryIso3, new Map());
    byCountry.get(o.countryIso3)!.set(o.indicatorKey, { value: o.value, year: o.year });
  }

  const regions = [
    "North Africa",
    "West Africa",
    "Central Africa",
    "East Africa",
    "Southern Africa",
  ];

  for (const region of regions) {
    const members = countries.filter((c) => c.region === region);
    const rows = members
      .map((c) => {
        const m = byCountry.get(c.iso3);
        const p3 = m?.get("poverty_300_2021ppp");
        const mpm = m?.get("mpm_headcount");
        const u5 = m?.get("u5_mortality");
        const water = m?.get("basic_water");
        const food = m?.get("undernourishment");
        const elec = m?.get("electricity_access");
        return [
          c.name,
          p3 ? `${p3.value.toFixed(1)}% (${p3.year})` : "—",
          mpm ? `${mpm.value.toFixed(1)}% (${mpm.year})` : "—",
          u5 ? `${u5.value.toFixed(1)}` : "—",
          water ? `${water.value.toFixed(1)}%` : "—",
          food ? `${food.value.toFixed(1)}%` : "—",
          elec ? `${elec.value.toFixed(1)}%` : "—",
        ];
      })
      .filter((r) => r.slice(1).some((cell) => cell !== "—"));

    if (rows.length === 0) continue;

    const title = `${region} Core Poverty, Health & Infrastructure Indicators (World Bank WDI)`;
    const slug = slugifyText(title);
    const dataTable = {
      columns: [
        "Country",
        "$3.00/day Poverty",
        "Multidim. Poverty",
        "Under-5 Mort./1,000",
        "Basic Water",
        "Undernourished",
        "Electricity",
      ],
      data: rows,
    };

    await prisma.povertyDataSource.upsert({
      where: { slug },
      update: {
        title,
        description: `Authoritative country-level indicators for ${region} pulled directly from the World Bank World Development Indicators (WDI) API, including 2021 PPP extreme poverty, multidimensional poverty, under-5 mortality, basic drinking water (WHO/UNICEF JMP), undernourishment (FAO), and electricity access.`,
        sourceUrl: "https://data.worldbank.org/",
        sourceOrg: "World Bank WDI (with WHO/UNICEF JMP, FAO & UN IGME)",
        dataTable,
        geographicScope: region,
        timeRange: "Latest available (2021–2025)",
        dataType: "poverty_rate",
        isVerified: true,
        isActive: true,
        submissionNotes:
          "Automated snapshot from the official World Bank WDI REST API using latest non-empty value per country.",
      },
      create: {
        slug,
        title,
        description: `Authoritative country-level indicators for ${region} pulled directly from the World Bank World Development Indicators (WDI) API, including 2021 PPP extreme poverty, multidimensional poverty, under-5 mortality, basic drinking water (WHO/UNICEF JMP), undernourishment (FAO), and electricity access.`,
        sourceUrl: "https://data.worldbank.org/",
        sourceOrg: "World Bank WDI (with WHO/UNICEF JMP, FAO & UN IGME)",
        dataTable,
        geographicScope: region,
        timeRange: "Latest available (2021–2025)",
        dataType: "poverty_rate",
        isVerified: true,
        isActive: true,
        submissionNotes:
          "Automated snapshot from the official World Bank WDI REST API using latest non-empty value per country.",
        submitterId,
      },
    });
    console.log(`  ✅ Upserted regional WDI dataset: ${title} (${rows.length} rows)`);
  }

  // Continental Africa summary table
  const summaryRows = regions.map((region) => {
    const members = countries.filter((c) => c.region === region);
    const collect = (key: string) =>
      members
        .map((c) => byCountry.get(c.iso3)?.get(key)?.value)
        .filter((v): v is number => v !== undefined);
    return [
      region,
      String(members.length),
      `${avg(collect("poverty_300_2021ppp"))}%`,
      `${avg(collect("mpm_headcount"))}%`,
      avg(collect("u5_mortality")),
      `${avg(collect("basic_water"))}%`,
      `${avg(collect("undernourishment"))}%`,
      `${avg(collect("electricity_access"))}%`,
    ];
  });

  const contTitle = "Africa Subregional Poverty, WASH & Health Benchmark (World Bank WDI)";
  const contSlug = slugifyText(contTitle);
  await prisma.povertyDataSource.upsert({
    where: { slug: contSlug },
    update: {
      title: contTitle,
      description:
        "Unweighted country averages across Africa's five subregions synthesized from the latest World Bank WDI observations for extreme poverty ($3.00/day, 2021 PPP), multidimensional poverty, child mortality, clean water access, undernourishment, and electricity.",
      sourceUrl: "https://data.worldbank.org/",
      sourceOrg: "World Bank WDI",
      dataTable: {
        columns: [
          "Subregion",
          "Countries",
          "Avg $3.00/day",
          "Avg MPM",
          "Avg U5 Mort./1k",
          "Avg Basic Water",
          "Avg Undernourished",
          "Avg Electricity",
        ],
        data: summaryRows,
      },
      geographicScope: "Continental Africa",
      timeRange: "Latest available (2021–2025)",
      dataType: "poverty_rate",
      isVerified: true,
      isActive: true,
      submissionNotes:
        "Computed unweighted averages across available country observations from the World Bank WDI API.",
    },
    create: {
      slug: contSlug,
      title: contTitle,
      description:
        "Unweighted country averages across Africa's five subregions synthesized from the latest World Bank WDI observations for extreme poverty ($3.00/day, 2021 PPP), multidimensional poverty, child mortality, clean water access, undernourishment, and electricity.",
      sourceUrl: "https://data.worldbank.org/",
      sourceOrg: "World Bank WDI",
      dataTable: {
        columns: [
          "Subregion",
          "Countries",
          "Avg $3.00/day",
          "Avg MPM",
          "Avg U5 Mort./1k",
          "Avg Basic Water",
          "Avg Undernourished",
          "Avg Electricity",
        ],
        data: summaryRows,
      },
      geographicScope: "Continental Africa",
      timeRange: "Latest available (2021–2025)",
      dataType: "poverty_rate",
      isVerified: true,
      isActive: true,
      submissionNotes:
        "Computed unweighted averages across available country observations from the World Bank WDI API.",
      submitterId,
    },
  });

  // Also add an authoritative World Bank agricultural value-added & rural share overview (replacing reliance on vendor blog)
  const agRows = regions.map((region) => {
    const members = countries.filter((c) => c.region === region);
    const collect = (key: string) =>
      members
        .map((c) => byCountry.get(c.iso3)?.get(key)?.value)
        .filter((v): v is number => v !== undefined);
    return [
      region,
      `${avg(collect("agriculture_gdp_share"))}%`,
      `${avg(collect("rural_population_pct"))}%`,
      `${avg(collect("undernourishment"))}%`,
      `${avg(collect("internet_users"))}%`,
    ];
  });

  const agTitle = "Africa Agriculture, Rural Livelihoods & Food Security Benchmark (World Bank WDI)";
  const agSlug = slugifyText(agTitle);
  await prisma.povertyDataSource.upsert({
    where: { slug: agSlug },
    update: {
      title: agTitle,
      description:
        "Subregional benchmark of agriculture's share of GDP, rural population share, undernourishment prevalence, and internet connectivity—sourced from World Bank WDI and FAO.",
      sourceUrl: "https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS",
      sourceOrg: "World Bank WDI & FAO",
      dataTable: {
        columns: [
          "Subregion",
          "Avg Ag. % GDP",
          "Avg Rural Pop. %",
          "Avg Undernourished %",
          "Avg Internet Users %",
        ],
        data: agRows,
      },
      geographicScope: "Continental Africa",
      timeRange: "Latest available (2024–2025)",
      dataType: "food_insecurity",
      isVerified: true,
      isActive: true,
      submissionNotes:
        "Authoritative statistical benchmark complementing qualitative regional agricultural profiles.",
    },
    create: {
      slug: agSlug,
      title: agTitle,
      description:
        "Subregional benchmark of agriculture's share of GDP, rural population share, undernourishment prevalence, and internet connectivity—sourced from World Bank WDI and FAO.",
      sourceUrl: "https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS",
      sourceOrg: "World Bank WDI & FAO",
      dataTable: {
        columns: [
          "Subregion",
          "Avg Ag. % GDP",
          "Avg Rural Pop. %",
          "Avg Undernourished %",
          "Avg Internet Users %",
        ],
        data: agRows,
      },
      geographicScope: "Continental Africa",
      timeRange: "Latest available (2024–2025)",
      dataType: "food_insecurity",
      isVerified: true,
      isActive: true,
      submissionNotes:
        "Authoritative statistical benchmark complementing qualitative regional agricultural profiles.",
      submitterId,
    },
  });

  console.log("🎉 World Bank WDI ingestion complete!");
}

main()
  .catch((err) => {
    console.error("❌ Failed ingest-worldbank-wdi:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
