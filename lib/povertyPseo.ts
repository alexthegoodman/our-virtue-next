import type { CanonicalRegionName } from "./povertyMapData";
import {
  formatIndicatorValue,
  INDICATOR_MAP,
  type CountryProfileRecord,
  type IndicatorObservationRecord,
  slugifyText,
} from "./povertyIndicators";

export interface RegionSlugDef {
  slug: string;
  name: CanonicalRegionName;
  headline: string;
  intro: string;
}

export const REGION_PAGES: RegionSlugDef[] = [
  {
    slug: "west-africa",
    name: "West Africa",
    headline: "West Africa Poverty, Health & Enterprise Data",
    intro:
      "Country-level poverty, maternal and child mortality, clean water, food security, agriculture, and SME financing indicators across West Africa.",
  },
  {
    slug: "east-africa",
    name: "East Africa",
    headline: "East Africa Poverty, Health & Enterprise Data",
    intro:
      "Compare extreme poverty ($3.00/day, 2021 PPP), multidimensional deprivation, health outcomes, water access, and economic growth across East Africa.",
  },
  {
    slug: "central-africa",
    name: "Central Africa",
    headline: "Central Africa Poverty, Health & Data-Gap Profile",
    intro:
      "Verified poverty, mortality, food security, infrastructure, and vital-registration indicators across Central Africa's seven nations.",
  },
  {
    slug: "southern-africa",
    name: "Southern Africa",
    headline: "Southern Africa Poverty, Inequality & Health Data",
    intro:
      "Poverty rates, income inequality (Gini index), health transitions, clean water, and private-sector development indicators across Southern Africa.",
  },
  {
    slug: "north-africa",
    name: "North Africa",
    headline: "North Africa Poverty, Health & Infrastructure Data",
    intro:
      "Indicators spanning extreme poverty, literacy, electricity, water access, mortality trends, and regional development across North Africa.",
  },
  {
    slug: "sub-saharan-africa",
    name: "Sub-Saharan Africa",
    headline: "Sub-Saharan Africa Poverty & Development Benchmark",
    intro:
      "Aggregated benchmarks across West, Central, East, and Southern Africa covering extreme poverty, multidimensional deprivation, health, and the informal economy.",
  },
  {
    slug: "continental-africa",
    name: "Continental Africa",
    headline: "Continental Africa Poverty & Opportunity Overview",
    intro:
      "Pan-African comparison of poverty lines (2021 PPP), mortality, WASH infrastructure, agriculture, digital connectivity, and enterprise financing.",
  },
];

export const REGION_BY_SLUG: Record<string, RegionSlugDef> = Object.fromEntries(
  REGION_PAGES.map((r) => [r.slug, r])
);

export function getRegionSlug(name: string): string {
  return slugifyText(name);
}

export interface TopicPageDef {
  slug: string;
  title: string;
  shortTitle: string;
  metaDescription: string;
  primaryIndicator: string;
  secondaryIndicators: string[];
  datasetTypes: string[];
  intro: string;
  methodologyNote: string;
  relatedReadings: Array<{ kind: "Poem" | "Essay"; title: string; href: string }>;
}

export const TOPIC_PAGES: TopicPageDef[] = [
  {
    slug: "extreme-poverty",
    title: "Extreme Poverty in Africa by Country ($3.00/day, 2021 PPP)",
    shortTitle: "Extreme Poverty",
    metaDescription:
      "Country-by-country extreme poverty rates in Africa at the World Bank 2021 PPP $3.00/day and $4.20/day lines, plus national poverty lines and verified CSV downloads.",
    primaryIndicator: "poverty_300_2021ppp",
    secondaryIndicators: ["poverty_420_2021ppp", "poverty_national"],
    datasetTypes: ["poverty_rate", "income_distribution"],
    intro:
      "Monetary extreme poverty measures the share of people living below the World Bank's updated 2021 Purchasing Power Parity (PPP) threshold of $3.00 per day. Below you can compare countries across Africa, inspect survey years versus modeled 2024 nowcasts, and export the full table to CSV.",
    methodologyNote:
      "Primary values come from the World Bank World Development Indicators (SI.POV.DDAY) official household surveys, backfilled where missing with World Bank Poverty and Inequality Platform (PIP) 2024 nowcasts explicitly tagged as Estimate.",
    relatedReadings: [
      { kind: "Poem", title: "Be Generous", href: "/salvation/be-generous" },
      { kind: "Poem", title: "Our Mission", href: "/salvation/our-mission" },
    ],
  },
  {
    slug: "multidimensional-poverty",
    title: "Multidimensional Poverty in Africa by Country (World Bank MPM)",
    shortTitle: "Multidimensional Poverty",
    metaDescription:
      "Compare multidimensional poverty across Africa—capturing overlapping deprivations in income, education, electricity, drinking water, and sanitation.",
    primaryIndicator: "mpm_headcount",
    secondaryIndicators: ["poverty_300_2021ppp", "electricity_access", "basic_water"],
    datasetTypes: ["poverty_rate", "continental_analysis"],
    intro:
      "Income alone misses critical forms of hardship. The World Bank Multidimensional Poverty Measure (MPM) captures households simultaneously deprived across monetary income, educational attainment, and basic infrastructure such as water, sanitation, and electricity.",
    methodologyNote:
      "Data sourced from World Bank WDI (SI.POV.MPWB). Because MPM combines multiple household indicators, headcount ratios are typically higher than $3.00/day monetary poverty alone.",
    relatedReadings: [
      { kind: "Poem", title: "Love One Another", href: "/salvation/love-one-another" },
      { kind: "Essay", title: "The Cost of Staying", href: "/blog/the-cost-of-staying" },
    ],
  },
  {
    slug: "child-and-maternal-mortality",
    title: "Child & Maternal Mortality in Africa by Country",
    shortTitle: "Child & Maternal Mortality",
    metaDescription:
      "Compare under-5 mortality, maternal mortality ratios, and life expectancy across African nations using UN IGME, WHO, and World Bank WDI data.",
    primaryIndicator: "u5_mortality",
    secondaryIndicators: ["maternal_mortality", "life_expectancy"],
    datasetTypes: [
      "mortality_statistics",
      "crisis_mortality_analysis",
      "age_stratified_mortality",
      "regional_mortality_analysis",
      "infectious_disease_analysis",
      "health_transition_analysis",
      "continental_health_overview",
    ],
    intro:
      "Child survival and maternal health are among the clearest indicators of whether healthcare systems reach vulnerable families. This ranking pairs under-5 mortality per 1,000 live births with maternal mortality ratios and life expectancy across Africa.",
    methodologyNote:
      "Sourced from UN Inter-agency Group for Child Mortality Estimation (SH.DYN.MORT) and WHO maternal mortality models (SH.STA.MMRT) via World Bank WDI. Note that vital registration completeness varies widely by subregion.",
    relatedReadings: [
      { kind: "Poem", title: "Follow The Doctor", href: "/being-together/follow-the-doctor" },
      { kind: "Poem", title: "Endure Affliction", href: "/suffering/endure-affliction" },
    ],
  },
  {
    slug: "clean-water-and-sanitation",
    title: "Clean Water & Sanitation Access in Africa by Country (WASH)",
    shortTitle: "Clean Water & Sanitation",
    metaDescription:
      "WHO/UNICEF Joint Monitoring Programme (JMP) country rankings for basic drinking water and sanitation access across Africa, with subregional averages and CSV export.",
    primaryIndicator: "basic_water",
    secondaryIndicators: ["basic_sanitation", "u5_mortality"],
    datasetTypes: ["healthcare", "mortality_statistics"],
    intro:
      "Safe drinking water and basic sanitation directly determine child health, school attendance, and daily dignity—especially for rural mothers and girls. Compare WHO/UNICEF JMP coverage estimates across African countries below.",
    methodologyNote:
      "Values reflect at-least-basic drinking water (SH.H2O.BASW.ZS) and sanitation (SH.STA.BASS.ZS) services modeled by the WHO/UNICEF Joint Monitoring Programme (JMP) via World Bank WDI.",
    relatedReadings: [
      { kind: "Poem", title: "Stay Healthy", href: "/substances-and-health/stay-healthy" },
      { kind: "Poem", title: "Be Generous", href: "/salvation/be-generous" },
    ],
  },
  {
    slug: "food-insecurity",
    title: "Undernourishment & Food Insecurity in Africa by Country",
    shortTitle: "Food Insecurity",
    metaDescription:
      "Country rankings of undernourishment prevalence across Africa from FAO and World Bank WDI, paired with rural population share and agricultural benchmarks.",
    primaryIndicator: "undernourishment",
    secondaryIndicators: ["agriculture_gdp_share", "rural_population_pct"],
    datasetTypes: ["food_insecurity", "agricultural_profile", "continental_analysis"],
    intro:
      "Prevalence of undernourishment estimates the share of each country's population lacking sufficient dietary energy for an active, healthy life. Pairing hunger metrics with rural livelihoods highlights where storage, roads, and smallholder support matter most.",
    methodologyNote:
      "Food insecurity rates reflect FAO prevalence of undernourishment (SN.ITK.DEFC.ZS) distributed through World Bank WDI. Values represent modeled three-year-centered estimates.",
    relatedReadings: [
      { kind: "Poem", title: "Be Generous", href: "/salvation/be-generous" },
      { kind: "Poem", title: "Peace With Less", href: "/worry-and-painful-thoughts/peace-with-less" },
    ],
  },
  {
    slug: "education-and-literacy",
    title: "Adult Literacy & Education Context in Africa by Country",
    shortTitle: "Education & Literacy",
    metaDescription:
      "Compare adult literacy rates (ages 15+) across African countries using UNESCO Institute for Statistics and World Bank WDI data.",
    primaryIndicator: "adult_literacy",
    secondaryIndicators: ["internet_users", "rural_population_pct"],
    datasetTypes: ["education", "digital_investment_analysis"],
    intro:
      "Adult literacy shapes economic opportunity, civic participation, health outcomes, and direct access to written knowledge and Scripture. Compare latest UNESCO-reported literacy rates across African nations—and see where audio and oral tools remain essential.",
    methodologyNote:
      "Sourced from UNESCO Institute for Statistics via World Bank WDI (SE.ADT.LITR.ZS). Survey years vary across countries; check each row's reference year carefully.",
    relatedReadings: [
      {
        kind: "Essay",
        title: "Scripture Under Bamboo Stalks",
        href: "/blog/scripture-under-bamboo-stalks",
      },
      { kind: "Poem", title: "Practice The Word", href: "/the-straight-path/practice-the-word" },
    ],
  },
  {
    slug: "energy-and-digital-access",
    title: "Electricity & Internet Access in Africa by Country",
    shortTitle: "Energy & Digital Access",
    metaDescription:
      "Country-by-country access to electricity and internet connectivity across Africa—showing both infrastructure gaps and digital ministry & enterprise readiness.",
    primaryIndicator: "electricity_access",
    secondaryIndicators: ["internet_users", "gdp_per_capita"],
    datasetTypes: ["digital_investment_analysis", "regional_performance"],
    intro:
      "Reliable electricity and internet connectivity unlock small business growth, remote learning, mobile banking, and digital access to Scripture and community. Compare national electrification and internet adoption across Africa below.",
    methodologyNote:
      "Electricity access (EG.ELC.ACCS.ZS) reflects World Bank/IEA/IRENA modeled estimates; internet use (IT.NET.USER.ZS) is sourced from ITU via World Bank WDI.",
    relatedReadings: [
      {
        kind: "Essay",
        title: "Scripture Under Bamboo Stalks",
        href: "/blog/scripture-under-bamboo-stalks",
      },
      { kind: "Poem", title: "Work In Peace", href: "/the-straight-path/work-in-peace" },
    ],
  },
  {
    slug: "sme-and-informal-economy",
    title: "Economic Context, Inequality & SME Opportunity in Africa",
    shortTitle: "Economy & Enterprise",
    metaDescription:
      "Compare GDP per capita, Gini income inequality, and agriculture's share of GDP alongside IFC, AfDB, and IMF enterprise research across Africa.",
    primaryIndicator: "gdp_per_capita",
    secondaryIndicators: ["gini_index", "agriculture_gdp_share"],
    datasetTypes: [
      "sme_finance_analysis",
      "sme_banking_analysis",
      "informal_economy_analysis",
      "development_strategy",
      "regional_performance",
      "digital_investment_analysis",
    ],
    intro:
      "Poverty data tells only half the story. Understanding GDP per capita, income inequality, agriculture's economic share, and SME credit gaps shows where local enterprise, honest trade, and targeted investment can build lasting livelihoods.",
    methodologyNote:
      "Country figures combine World Bank WDI (GDP per capita and agriculture % GDP) and World Bank PIP household surveys (Gini index), paired with institutional reports from IFC, AfDB, and IMF.",
    relatedReadings: [
      { kind: "Poem", title: "Work In Peace", href: "/the-straight-path/work-in-peace" },
      { kind: "Poem", title: "Reward Each Other", href: "/being-together/reward-each-other" },
    ],
  },
];

export const TOPIC_BY_SLUG: Record<string, TopicPageDef> = Object.fromEntries(
  TOPIC_PAGES.map((t) => [t.slug, t])
);

/** Anti-thin-content indexation gate for country pages */
export function passesCountryIndexGate(
  observations: IndicatorObservationRecord[]
): boolean {
  if (observations.length < 5) return false;
  const distinctCategories = new Set(observations.map((o) => o.category));
  if (distinctCategories.size < 2) return false;
  const hasValidSource = observations.some(
    (o) => typeof o.sourceUrl === "string" && o.sourceUrl.startsWith("http")
  );
  return hasValidSource;
}

/** Anti-thin-content indexation gate for individual dataset pages */
export function passesDatasetIndexGate(dataset: {
  isVerified: boolean;
  sourceUrl: string;
  description: string | null;
  submissionNotes: string | null;
  dataTable: unknown;
}): boolean {
  if (!dataset.isVerified) return false;
  if (!dataset.sourceUrl || !dataset.sourceUrl.startsWith("http")) return false;
  const table = dataset.dataTable as { data?: unknown[] } | null;
  const rowCount = Array.isArray(table?.data) ? table!.data.length : 0;
  if (rowCount < 3) return false;
  const textWords = `${dataset.description || ""} ${dataset.submissionNotes || ""}`
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return textWords >= 12;
}

/** Build a non-generic, data-driven executive summary for a Country Profile */
export function buildCountryExecutiveSummary(
  country: CountryProfileRecord,
  observations: IndicatorObservationRecord[],
  regionAverages: Map<string, number>,
  totalCountriesWithIndicator: Map<string, number>,
  rankWithinAfrica: Map<string, number>
): string {
  const byKey = new Map(observations.map((o) => [o.indicatorKey, o]));
  const parts: string[] = [];

  const p3 = byKey.get("poverty_300_2021ppp");
  if (p3) {
    const rAvg = regionAverages.get("poverty_300_2021ppp");
    const rank = rankWithinAfrica.get("poverty_300_2021ppp");
    const total = totalCountriesWithIndicator.get("poverty_300_2021ppp");
    const typeLabel = p3.isEstimate ? "estimated" : "survey-reported";
    let sentence = `${country.name} (${country.region}) has a ${typeLabel} extreme poverty rate of ${p3.value.toFixed(1)}% at the $3.00/day 2021 PPP threshold (${p3.year})`;
    if (rAvg !== undefined) {
      const diff = p3.value - rAvg;
      const cmp =
        Math.abs(diff) < 1
          ? `roughly in line with the ${country.region} average (${rAvg.toFixed(1)}%)`
          : diff > 0
            ? `${diff.toFixed(1)} percentage points above the ${country.region} average (${rAvg.toFixed(1)}%)`
            : `${Math.abs(diff).toFixed(1)} percentage points below the ${country.region} average (${rAvg.toFixed(1)}%)`;
      sentence += `, ${cmp}`;
    }
    if (rank !== undefined && total !== undefined) {
      sentence += `—ranking #${rank} highest among ${total} African countries with reported data.`;
    } else {
      sentence += ".";
    }
    parts.push(sentence);
  }

  const mpm = byKey.get("mpm_headcount");
  const u5 = byKey.get("u5_mortality");
  if (mpm && u5) {
    parts.push(
      `Beyond income, ${mpm.value.toFixed(1)}% of residents experience multidimensional deprivation (${mpm.year}), and under-5 mortality stands at ${u5.value.toFixed(1)} deaths per 1,000 live births (${u5.year}).`
    );
  } else if (u5) {
    parts.push(
      `Under-5 mortality stands at ${u5.value.toFixed(1)} deaths per 1,000 live births (${u5.year}).`
    );
  }

  const water = byKey.get("basic_water");
  const elec = byKey.get("electricity_access");
  const net = byKey.get("internet_users");
  const infraBits: string[] = [];
  if (water) infraBits.push(`${water.value.toFixed(1)}% basic drinking water`);
  if (elec) infraBits.push(`${elec.value.toFixed(1)}% electricity`);
  if (net) infraBits.push(`${net.value.toFixed(1)}% internet use`);
  if (infraBits.length > 0) {
    parts.push(`Access to core services reaches ${infraBits.join(", ")}.`);
  }

  if (parts.length === 0) {
    return `${country.name} is located in ${country.region}. Explore regional reports and verified datasets linked below as additional country-level indicators are ingested.`;
  }
  return parts.join(" ");
}

/** Generate citation string for datasets & profiles */
export function buildCitation(params: {
  title: string;
  url: string;
  sourceOrg?: string | null;
  timeRange?: string | null;
}): string {
  const today = new Date().toISOString().slice(0, 10);
  const org = params.sourceOrg ? `${params.sourceOrg}. ` : "";
  const range = params.timeRange ? ` (${params.timeRange}).` : ".";
  return `${org}"${params.title}"${range} Compiled by Our Virtue Poverty Data Repository. Accessed ${today}. ${params.url}`;
}

export function sortObservationsForTopic(
  rows: Array<{ country: CountryProfileRecord; obs: IndicatorObservationRecord }>,
  indicatorKey: string
) {
  const def = INDICATOR_MAP[indicatorKey];
  // Put highest-need countries first (higher_is_worse descending; lower_is_worse ascending)
  const ascending = def?.direction === "lower_is_worse";
  return [...rows].sort((a, b) =>
    ascending ? a.obs.value - b.obs.value : b.obs.value - a.obs.value
  );
}

export function formatShortObsValue(obs: IndicatorObservationRecord): string {
  return formatIndicatorValue(obs.value, obs.indicatorKey);
}
