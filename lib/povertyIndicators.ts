import type { DataCategoryId } from "./povertyMapData";

export type IndicatorDirection = "higher_is_worse" | "lower_is_worse" | "neutral";

export interface IndicatorDefinition {
  key: string;
  label: string;
  shortLabel: string;
  category: Exclude<DataCategoryId, "all">;
  unit: string;
  direction: IndicatorDirection;
  description: string;
  sourceOrg: string;
  sourceCode: string;
  sourceUrl: string;
  /** Thresholds defining 5 color buckets [b1, b2, b3, b4] ascending */
  breaks: [number, number, number, number];
  decimals?: number;
}

export interface CountryProfileRecord {
  id: string;
  iso3: string;
  slug: string;
  name: string;
  continent: string;
  region: string;
  isSubSaharan: boolean;
  population: number | null;
  gdpPerCapita: number | null;
  summary: string | null;
  dataUpdatedAt: string | null;
}

export interface IndicatorObservationRecord {
  id: string;
  countryIso3: string;
  indicatorKey: string;
  label: string;
  category: string;
  value: number;
  unit: string;
  year: number;
  isEstimate: boolean;
  sourceOrg: string;
  sourceUrl: string;
  sourceCode: string | null;
  fetchedAt: string;
}

export const INDICATOR_DEFINITIONS: IndicatorDefinition[] = [
  // Poverty & Inequality (2021 PPP)
  {
    key: "poverty_300_2021ppp",
    label: "Extreme Poverty ($3.00/day, 2021 PPP)",
    shortLabel: "$3.00/day Poverty",
    category: "poverty_ag",
    unit: "%",
    direction: "higher_is_worse",
    description:
      "Share of the population living on less than $3.00 per day at 2021 purchasing power parity (World Bank PIP / WDI).",
    sourceOrg: "World Bank PIP",
    sourceCode: "SI.POV.DDAY",
    sourceUrl: "https://pip.worldbank.org/",
    breaks: [10, 25, 40, 55],
    decimals: 1,
  },
  {
    key: "poverty_420_2021ppp",
    label: "Poverty Rate ($4.20/day, 2021 PPP)",
    shortLabel: "$4.20/day Poverty",
    category: "poverty_ag",
    unit: "%",
    direction: "higher_is_worse",
    description:
      "Share of the population living on less than $4.20 per day at 2021 purchasing power parity.",
    sourceOrg: "World Bank PIP",
    sourceCode: "SI.POV.LMIC",
    sourceUrl: "https://pip.worldbank.org/",
    breaks: [20, 40, 60, 75],
    decimals: 1,
  },
  {
    key: "mpm_headcount",
    label: "Multidimensional Poverty (World Bank MPM)",
    shortLabel: "Multidimensional Poverty",
    category: "poverty_ag",
    unit: "%",
    direction: "higher_is_worse",
    description:
      "Share of people deprived across monetary income, education, and basic infrastructure (World Bank MPM).",
    sourceOrg: "World Bank WDI",
    sourceCode: "SI.POV.MPWB",
    sourceUrl: "https://data.worldbank.org/indicator/SI.POV.MPWB",
    breaks: [15, 35, 55, 70],
    decimals: 1,
  },
  {
    key: "poverty_national",
    label: "Poverty at National Poverty Line",
    shortLabel: "National Poverty Line",
    category: "poverty_ag",
    unit: "%",
    direction: "higher_is_worse",
    description:
      "Percentage of the population living below each country's official national poverty line.",
    sourceOrg: "World Bank WDI",
    sourceCode: "SI.POV.NAHC",
    sourceUrl: "https://data.worldbank.org/indicator/SI.POV.NAHC",
    breaks: [20, 35, 50, 65],
    decimals: 1,
  },
  {
    key: "undernourishment",
    label: "Prevalence of Undernourishment",
    shortLabel: "Undernourishment",
    category: "poverty_ag",
    unit: "%",
    direction: "higher_is_worse",
    description:
      "Share of the population whose habitual food consumption is insufficient for active, healthy life (FAO via WDI).",
    sourceOrg: "FAO / World Bank WDI",
    sourceCode: "SN.ITK.DEFC.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/SN.ITK.DEFC.ZS",
    breaks: [5, 15, 25, 35],
    decimals: 1,
  },
  {
    key: "gini_index",
    label: "Income Inequality (Gini Index)",
    shortLabel: "Gini Index",
    category: "economy",
    unit: "index",
    direction: "higher_is_worse",
    description:
      "Measure of income or consumption inequality from 0 (perfect equality) to 100 (maximum inequality).",
    sourceOrg: "World Bank PIP",
    sourceCode: "SI.POV.GINI",
    sourceUrl: "https://pip.worldbank.org/",
    breaks: [32, 38, 44, 52],
    decimals: 1,
  },

  // Health & WASH
  {
    key: "u5_mortality",
    label: "Under-5 Mortality Rate",
    shortLabel: "Under-5 Mortality",
    category: "health",
    unit: "per 1,000",
    direction: "higher_is_worse",
    description:
      "Probability per 1,000 live births that a newborn baby will die before reaching age five.",
    sourceOrg: "UN IGME / World Bank WDI",
    sourceCode: "SH.DYN.MORT",
    sourceUrl: "https://data.worldbank.org/indicator/SH.DYN.MORT",
    breaks: [25, 50, 75, 100],
    decimals: 1,
  },
  {
    key: "maternal_mortality",
    label: "Maternal Mortality Ratio",
    shortLabel: "Maternal Mortality",
    category: "health",
    unit: "per 100,000",
    direction: "higher_is_worse",
    description:
      "Modeled estimate of maternal deaths per 100,000 live births.",
    sourceOrg: "WHO / World Bank WDI",
    sourceCode: "SH.STA.MMRT",
    sourceUrl: "https://data.worldbank.org/indicator/SH.STA.MMRT",
    breaks: [100, 250, 450, 650],
    decimals: 0,
  },
  {
    key: "life_expectancy",
    label: "Life Expectancy at Birth",
    shortLabel: "Life Expectancy",
    category: "health",
    unit: "years",
    direction: "lower_is_worse",
    description:
      "Average number of years a newborn infant would live under current mortality patterns.",
    sourceOrg: "World Bank WDI",
    sourceCode: "SP.DYN.LE00.IN",
    sourceUrl: "https://data.worldbank.org/indicator/SP.DYN.LE00.IN",
    breaks: [58, 63, 68, 73],
    decimals: 1,
  },
  {
    key: "basic_water",
    label: "Basic Drinking Water Access",
    shortLabel: "Clean Water Access",
    category: "health",
    unit: "%",
    direction: "lower_is_worse",
    description:
      "Share of the population using at least basic drinking water services (WHO/UNICEF JMP via WDI).",
    sourceOrg: "WHO/UNICEF JMP / WDI",
    sourceCode: "SH.H2O.BASW.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/SH.H2O.BASW.ZS",
    breaks: [50, 65, 78, 90],
    decimals: 1,
  },
  {
    key: "basic_sanitation",
    label: "Basic Sanitation Access",
    shortLabel: "Sanitation Access",
    category: "health",
    unit: "%",
    direction: "lower_is_worse",
    description:
      "Share of the population using at least basic sanitation services (WHO/UNICEF JMP via WDI).",
    sourceOrg: "WHO/UNICEF JMP / WDI",
    sourceCode: "SH.STA.BASS.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/SH.STA.BASS.ZS",
    breaks: [20, 35, 55, 75],
    decimals: 1,
  },

  // Education, Energy, Digital & Economy
  {
    key: "electricity_access",
    label: "Access to Electricity",
    shortLabel: "Electricity Access",
    category: "other",
    unit: "%",
    direction: "lower_is_worse",
    description:
      "Percentage of the population with access to electricity.",
    sourceOrg: "World Bank WDI",
    sourceCode: "EG.ELC.ACCS.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/EG.ELC.ACCS.ZS",
    breaks: [25, 45, 65, 85],
    decimals: 1,
  },
  {
    key: "adult_literacy",
    label: "Adult Literacy Rate (15+)",
    shortLabel: "Adult Literacy",
    category: "other",
    unit: "%",
    direction: "lower_is_worse",
    description:
      "Percentage of people ages 15 and older who can read and write a short simple statement.",
    sourceOrg: "UNESCO / World Bank WDI",
    sourceCode: "SE.ADT.LITR.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/SE.ADT.LITR.ZS",
    breaks: [45, 60, 75, 88],
    decimals: 1,
  },
  {
    key: "internet_users",
    label: "Internet Users (% of Population)",
    shortLabel: "Internet Access",
    category: "economy",
    unit: "%",
    direction: "lower_is_worse",
    description:
      "Individuals using the Internet from any location in the last 3 months.",
    sourceOrg: "ITU / World Bank WDI",
    sourceCode: "IT.NET.USER.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/IT.NET.USER.ZS",
    breaks: [15, 30, 45, 65],
    decimals: 1,
  },
  {
    key: "gdp_per_capita",
    label: "GDP per Capita (Current US$)",
    shortLabel: "GDP per Capita",
    category: "economy",
    unit: "USD",
    direction: "neutral",
    description:
      "Gross domestic product divided by midyear population in current U.S. dollars.",
    sourceOrg: "World Bank WDI",
    sourceCode: "NY.GDP.PCAP.CD",
    sourceUrl: "https://data.worldbank.org/indicator/NY.GDP.PCAP.CD",
    breaks: [700, 1200, 2500, 5000],
    decimals: 0,
  },
  {
    key: "agriculture_gdp_share",
    label: "Agriculture Value Added (% of GDP)",
    shortLabel: "Agriculture % GDP",
    category: "poverty_ag",
    unit: "%",
    direction: "neutral",
    description:
      "Share of GDP generated by agriculture, forestry, and fishing.",
    sourceOrg: "World Bank WDI",
    sourceCode: "NV.AGR.TOTL.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS",
    breaks: [8, 16, 25, 35],
    decimals: 1,
  },
  {
    key: "rural_population_pct",
    label: "Rural Population (% of Total)",
    shortLabel: "Rural Population",
    category: "other",
    unit: "%",
    direction: "neutral",
    description:
      "Share of the total population living in rural areas.",
    sourceOrg: "World Bank WDI",
    sourceCode: "SP.RUR.TOTL.ZS",
    sourceUrl: "https://data.worldbank.org/indicator/SP.RUR.TOTL.ZS",
    breaks: [30, 45, 60, 75],
    decimals: 1,
  },
];

export const INDICATOR_MAP: Record<string, IndicatorDefinition> =
  Object.fromEntries(INDICATOR_DEFINITIONS.map((d) => [d.key, d]));

export const DEFAULT_COUNTRY_INDICATOR = "poverty_300_2021ppp";

// 5-step sequential palettes (warm terracotta/crimson for higher=worse, deep teal->sand for lower=worse, slate-teal for neutral)
export const WORSE_HIGH_PALETTE = [
  "#f3dfb4",
  "#e5ab5c",
  "#cf6c3e",
  "#a8382c",
  "#761c1c",
] as const;

export const WORSE_LOW_PALETTE = [
  "#761c1c",
  "#b44d33",
  "#df9d52",
  "#8cb499",
  "#2d6a5d",
] as const;

export const NEUTRAL_PALETTE = [
  "#e4ebe8",
  "#bdd1c9",
  "#89afa3",
  "#4c8274",
  "#215247",
] as const;

export const NO_DATA_COLOR = "#eae4d8";

export function getIndicatorPalette(direction: IndicatorDirection) {
  if (direction === "higher_is_worse") return WORSE_HIGH_PALETTE;
  if (direction === "lower_is_worse") return WORSE_LOW_PALETTE;
  return NEUTRAL_PALETTE;
}

export function getIndicatorColor(
  indicatorKey: string,
  value: number | null | undefined
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return NO_DATA_COLOR;
  }
  const def = INDICATOR_MAP[indicatorKey];
  if (!def) return NO_DATA_COLOR;
  const palette = getIndicatorPalette(def.direction);
  const [b1, b2, b3, b4] = def.breaks;
  if (value < b1) return palette[0];
  if (value < b2) return palette[1];
  if (value < b3) return palette[2];
  if (value < b4) return palette[3];
  return palette[4];
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return String(Math.round(value));
}

export function formatIndicatorValue(
  value: number,
  indicatorKey: string
): string {
  const def = INDICATOR_MAP[indicatorKey];
  if (!def) return String(value);
  const decimals = def.decimals ?? 1;
  if (def.unit === "%") return `${value.toFixed(decimals)}%`;
  if (def.unit === "USD") return `$${Math.round(value).toLocaleString("en-US")}`;
  if (def.unit === "years") return `${value.toFixed(decimals)} yrs`;
  if (def.unit === "index") return value.toFixed(decimals);
  return `${value.toFixed(decimals)} ${def.unit}`;
}

export function getIndicatorLegendStops(indicatorKey: string): Array<{
  label: string;
  color: string;
}> {
  const def = INDICATOR_MAP[indicatorKey];
  if (!def) return [{ label: "No data", color: NO_DATA_COLOR }];
  const palette = getIndicatorPalette(def.direction);
  const [b1, b2, b3, b4] = def.breaks;
  const fmt = (n: number) =>
    def.unit === "USD" ? `$${formatCompactNumber(n)}` : `${n}${def.unit === "%" ? "%" : ""}`;

  return [
    { label: "No data", color: NO_DATA_COLOR },
    { label: `< ${fmt(b1)}`, color: palette[0] },
    { label: `${fmt(b1)}–${fmt(b2)}`, color: palette[1] },
    { label: `${fmt(b2)}–${fmt(b3)}`, color: palette[2] },
    { label: `${fmt(b3)}–${fmt(b4)}`, color: palette[3] },
    { label: `${fmt(b4)}+`, color: palette[4] },
  ];
}

export function slugifyText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

/** Curated Our Virtue readings to weave mission context into the Poverty Map & Data hub */
export const RELATED_VIRTUE_READINGS: Array<{
  kind: "Poem" | "Essay";
  title: string;
  href: string;
  summary: string;
}> = [
  {
    kind: "Essay",
    title: "Scripture Under Bamboo Stalks",
    href: "/blog/scripture-under-bamboo-stalks",
    summary:
      "Audio Bibles, solar tools, literacy, and serving the poor across rural Africa.",
  },
  {
    kind: "Essay",
    title: "The Cost of Staying",
    href: "/blog/the-cost-of-staying",
    summary:
      "On costly love, honest lament, and showing up for caregivers and the helpless.",
  },
  {
    kind: "Poem",
    title: "Be Generous",
    href: "/salvation/be-generous",
    summary: "A poem on open-handed mercy and caring for those in material need.",
  },
  {
    kind: "Poem",
    title: "Love One Another",
    href: "/salvation/love-one-another",
    summary: "Loving our neighbors not in words only, but in patience and action.",
  },
  {
    kind: "Poem",
    title: "Endure Affliction",
    href: "/suffering/endure-affliction",
    summary: "Finding steadiness and hope amid hardship and lasting sorrow.",
  },
  {
    kind: "Poem",
    title: "Our Mission",
    href: "/salvation/our-mission",
    summary: "Why bringing truth, peace, and practical help belong together.",
  },
];

export function downloadCountryIndicatorsCsv(
  countryName: string,
  observations: IndicatorObservationRecord[]
) {
  const escapeCell = (value: string) => {
    const needsQuotes = /[",\n\r]/.test(value);
    const escaped = value.replace(/"/g, '""');
    return needsQuotes ? `"${escaped}"` : escaped;
  };
  const header = ["Indicator", "Value", "Unit", "Year", "Type", "Source Org", "Source URL"];
  const rows = observations.map((obs) => [
    obs.label,
    String(obs.value),
    obs.unit,
    String(obs.year),
    obs.isEstimate ? "Estimate / Nowcast" : "Survey / Reported",
    obs.sourceOrg,
    obs.sourceUrl,
  ]);
  const lines = [
    header.map(escapeCell).join(","),
    ...rows.map((r) => r.map(escapeCell).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slugifyText(countryName)}-poverty-health-indicators.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
