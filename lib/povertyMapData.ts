export type SubRegionName =
  | "North Africa"
  | "West Africa"
  | "Central Africa"
  | "East Africa"
  | "Southern Africa";

export type BroadScopeName = "Continental Africa" | "Sub-Saharan Africa";

export type CanonicalRegionName = SubRegionName | BroadScopeName;

export type DataCategoryId =
  | "all"
  | "health"
  | "poverty_ag"
  | "economy"
  | "other";

export type ChoroplethMetric = "severity" | "coverage";

export interface PovertyDataTable {
  columns: string[];
  data: unknown[][];
}

export interface PovertyMapRecord {
  id: string;
  slug?: string | null;
  title: string;
  description: string | null;
  sourceUrl: string;
  sourceOrg: string | null;
  dataTable: unknown;
  geographicScope: string;
  timeRange: string | null;
  dataType: string;
  isVerified: boolean;
  submissionNotes: string | null;
  createdAt?: string | Date;
  submitter?: {
    username: string;
  } | null;
}

export interface RegionMeta {
  name: CanonicalRegionName;
  shortLabel: string;
  kind: "subregion" | "broad";
  center: [number, number];
  bounds: [[number, number], [number, number]];
  description: string;
}

export const SUBREGION_NAMES: SubRegionName[] = [
  "North Africa",
  "West Africa",
  "Central Africa",
  "East Africa",
  "Southern Africa",
];

export const BROAD_SCOPE_NAMES: BroadScopeName[] = [
  "Continental Africa",
  "Sub-Saharan Africa",
];

export const AFRICA_BOUNDS: [[number, number], [number, number]] = [
  [-20, -37],
  [54, 39],
];

export const REGION_META: Record<CanonicalRegionName, RegionMeta> = {
  "North Africa": {
    name: "North Africa",
    shortLabel: "North Africa",
    kind: "subregion",
    center: [14, 24],
    bounds: [
      [-17.1, 8.2],
      [38.4, 37.4],
    ],
    description:
      "Algeria, Egypt, Libya, Morocco, Sudan, Tunisia, and Western Sahara",
  },
  "West Africa": {
    name: "West Africa",
    shortLabel: "West Africa",
    kind: "subregion",
    center: [-3, 13.5],
    bounds: [
      [-17.6, 4.2],
      [15.9, 27.4],
    ],
    description:
      "Benin, Burkina Faso, Côte d'Ivoire, Gambia, Ghana, Guinea, Guinea-Bissau, Liberia, Mali, Mauritania, Niger, Nigeria, Senegal, Sierra Leone, and Togo",
  },
  "Central Africa": {
    name: "Central Africa",
    shortLabel: "Central Africa",
    kind: "subregion",
    center: [20, 4],
    bounds: [
      [8.5, -13.3],
      [31.2, 23.4],
    ],
    description:
      "Cameroon, Central African Republic, Chad, Republic of the Congo, Democratic Republic of the Congo, Equatorial Guinea, and Gabon",
  },
  "East Africa": {
    name: "East Africa",
    shortLabel: "East Africa",
    kind: "subregion",
    center: [37, 2],
    bounds: [
      [23.9, -26.7],
      [51.1, 18.0],
    ],
    description:
      "Burundi, Djibouti, Eritrea, Ethiopia, Kenya, Madagascar, Malawi, Mozambique, Rwanda, Somalia, Somaliland, South Sudan, Tanzania, and Uganda",
  },
  "Southern Africa": {
    name: "Southern Africa",
    shortLabel: "Southern Africa",
    kind: "subregion",
    center: [22, -21],
    bounds: [
      [11.6, -34.8],
      [33.5, -4.4],
    ],
    description:
      "Angola, Botswana, Eswatini, Lesotho, Namibia, South Africa, Zambia, and Zimbabwe",
  },
  "Continental Africa": {
    name: "Continental Africa",
    shortLabel: "Continental Africa",
    kind: "broad",
    center: [18, 2],
    bounds: AFRICA_BOUNDS,
    description: "Pan-African analyses covering all regions of the continent",
  },
  "Sub-Saharan Africa": {
    name: "Sub-Saharan Africa",
    shortLabel: "Sub-Saharan Africa",
    kind: "broad",
    center: [20, -4],
    bounds: [
      [-18, -36],
      [52, 24],
    ],
    description: "Analyses spanning West, Central, East, and Southern Africa",
  },
};

export const DATA_CATEGORIES: Array<{
  id: DataCategoryId;
  label: string;
  color: string;
}> = [
  { id: "all", label: "All Topics", color: "#6b5f2b" },
  { id: "health", label: "Health & Mortality", color: "#b03e2f" },
  { id: "poverty_ag", label: "Poverty & Agriculture", color: "#c26d27" },
  { id: "economy", label: "Economy & Enterprise", color: "#2d6a5d" },
  { id: "other", label: "Education & Other", color: "#5c6470" },
];

const DATA_TYPE_CATEGORY: Record<string, Exclude<DataCategoryId, "all">> = {
  // Health & Mortality
  crisis_mortality_analysis: "health",
  infectious_disease_analysis: "health",
  mortality_statistics: "health",
  age_stratified_mortality: "health",
  regional_mortality_analysis: "health",
  healthcare: "health",
  health_transition_analysis: "health",
  continental_health_overview: "health",

  // Poverty & Agriculture
  poverty_rate: "poverty_ag",
  food_insecurity: "poverty_ag",
  housing_cost: "poverty_ag",
  income_distribution: "poverty_ag",
  agricultural_profile: "poverty_ag",
  continental_analysis: "poverty_ag",

  // Economy & Enterprise
  employment: "economy",
  sme_finance_analysis: "economy",
  sme_banking_analysis: "economy",
  informal_economy_analysis: "economy",
  regional_performance: "economy",
  development_strategy: "economy",
  development_strategies: "economy",
  digital_investment_analysis: "economy",
  digital_investment_opportunities: "economy",

  // Education & Other
  education: "other",
  other: "other",
};

const DATA_TYPE_SEVERITY: Record<string, number> = {
  crisis_mortality_analysis: 100,
  infectious_disease_analysis: 85,
  mortality_statistics: 72,
  poverty_rate: 68,
  age_stratified_mortality: 60,
  food_insecurity: 56,
  regional_mortality_analysis: 48,
  healthcare: 42,
  housing_cost: 36,
  employment: 32,
  health_transition_analysis: 30,
  income_distribution: 28,
  continental_health_overview: 26,
  education: 24,
  sme_finance_analysis: 24,
  agricultural_profile: 22,
  sme_banking_analysis: 22,
  informal_economy_analysis: 20,
  continental_analysis: 18,
  regional_performance: 18,
  development_strategy: 14,
  development_strategies: 14,
  digital_investment_analysis: 12,
  digital_investment_opportunities: 12,
  other: 10,
};

const ACRONYMS = new Set(["sme", "msme", "who", "ifc", "imf", "afdb", "sdg"]);

export function formatDataTypeLabel(dataType: string): string {
  return dataType
    .replace(/_/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

export function getDataTypeCategory(
  dataType: string
): Exclude<DataCategoryId, "all"> {
  return DATA_TYPE_CATEGORY[dataType] || "other";
}

export function getCategoryMeta(categoryId: DataCategoryId) {
  return (
    DATA_CATEGORIES.find((c) => c.id === categoryId) || DATA_CATEGORIES[4]
  );
}

export function getSeverityScore(dataType: string): number {
  return DATA_TYPE_SEVERITY[dataType] ?? 10;
}

export function normalizeGeographicScope(
  scope: string
): CanonicalRegionName | null {
  const normalized = scope.trim().toLowerCase().replace(/[-_]+/g, " ");
  switch (normalized) {
    case "north africa":
    case "northern africa":
      return "North Africa";
    case "west africa":
    case "western africa":
      return "West Africa";
    case "central africa":
    case "middle africa":
      return "Central Africa";
    case "east africa":
    case "eastern africa":
      return "East Africa";
    case "southern africa":
      return "Southern Africa";
    case "africa":
    case "continental africa":
    case "pan africa":
    case "all africa":
      return "Continental Africa";
    case "sub saharan africa":
      return "Sub-Saharan Africa";
    default:
      return null;
  }
}

export function isSubRegion(
  region: CanonicalRegionName
): region is SubRegionName {
  return REGION_META[region].kind === "subregion";
}

export interface RegionSummary {
  name: CanonicalRegionName;
  meta: RegionMeta;
  sources: PovertyMapRecord[];
  sourceCount: number;
  verifiedCount: number;
  maxSeverity: number;
  categoryCounts: Record<Exclude<DataCategoryId, "all">, number>;
  organizations: string[];
  topCategory: Exclude<DataCategoryId, "all"> | null;
}

export function summarizeRegions(
  records: PovertyMapRecord[]
): Record<CanonicalRegionName, RegionSummary> {
  const grouped = new Map<CanonicalRegionName, PovertyMapRecord[]>();
  for (const name of [...SUBREGION_NAMES, ...BROAD_SCOPE_NAMES]) {
    grouped.set(name, []);
  }

  for (const record of records) {
    const region = normalizeGeographicScope(record.geographicScope);
    if (!region) continue;
    grouped.get(region)!.push(record);
  }

  const summaries = {} as Record<CanonicalRegionName, RegionSummary>;
  for (const [name, sources] of Array.from(grouped.entries())) {
    const sortedSources = [...sources].sort(
      (a, b) => getSeverityScore(b.dataType) - getSeverityScore(a.dataType)
    );
    const categoryCounts: Record<Exclude<DataCategoryId, "all">, number> = {
      health: 0,
      poverty_ag: 0,
      economy: 0,
      other: 0,
    };
    const orgSet = new Set<string>();
    let verifiedCount = 0;
    let maxSeverity = 0;

    for (const s of sortedSources) {
      const cat = getDataTypeCategory(s.dataType);
      categoryCounts[cat] += 1;
      if (s.isVerified) verifiedCount += 1;
      if (s.sourceOrg) orgSet.add(s.sourceOrg);
      const score = getSeverityScore(s.dataType);
      if (score > maxSeverity) maxSeverity = score;
    }

    let topCategory: Exclude<DataCategoryId, "all"> | null = null;
    let topCount = 0;
    for (const cat of Object.keys(categoryCounts) as Array<
      Exclude<DataCategoryId, "all">
    >) {
      if (categoryCounts[cat] > topCount) {
        topCount = categoryCounts[cat];
        topCategory = cat;
      }
    }

    summaries[name] = {
      name,
      meta: REGION_META[name],
      sources: sortedSources,
      sourceCount: sortedSources.length,
      verifiedCount,
      maxSeverity,
      categoryCounts,
      organizations: Array.from(orgSet),
      topCategory,
    };
  }

  return summaries;
}

export interface ChoroplethStop {
  label: string;
  color: string;
}

export const SEVERITY_STOPS: ChoroplethStop[] = [
  { label: "No data", color: "#eae4d8" },
  { label: "1–29", color: "#f3dfb4" },
  { label: "30–49", color: "#e5ab5c" },
  { label: "50–69", color: "#cf6c3e" },
  { label: "70–84", color: "#a8382c" },
  { label: "85+", color: "#761c1c" },
];

export const COVERAGE_STOPS: ChoroplethStop[] = [
  { label: "0", color: "#eae4d8" },
  { label: "1", color: "#d5e0c3" },
  { label: "2", color: "#a2bd8c" },
  { label: "3", color: "#689262" },
  { label: "4", color: "#366a55" },
  { label: "5+", color: "#1d4b41" },
];

export function getChoroplethColor(
  summary: RegionSummary,
  metric: ChoroplethMetric
): string {
  if (summary.sourceCount === 0) {
    return "#eae4d8";
  }

  if (metric === "coverage") {
    const count = summary.sourceCount;
    if (count >= 5) return COVERAGE_STOPS[5].color;
    if (count === 4) return COVERAGE_STOPS[4].color;
    if (count === 3) return COVERAGE_STOPS[3].color;
    if (count === 2) return COVERAGE_STOPS[2].color;
    return COVERAGE_STOPS[1].color;
  }

  const score = summary.maxSeverity;
  if (score >= 85) return SEVERITY_STOPS[5].color;
  if (score >= 70) return SEVERITY_STOPS[4].color;
  if (score >= 50) return SEVERITY_STOPS[3].color;
  if (score >= 30) return SEVERITY_STOPS[2].color;
  return SEVERITY_STOPS[1].color;
}

export function getSeverityLabel(score: number): string {
  if (score >= 85) return "Critical";
  if (score >= 70) return "Very High";
  if (score >= 50) return "High";
  if (score >= 30) return "Elevated";
  if (score > 0) return "Moderate";
  return "No Data";
}

export function parseDataTable(raw: unknown): {
  columns: string[];
  data: string[][];
} | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as { columns?: unknown; data?: unknown };
  if (!Array.isArray(candidate.columns) || !Array.isArray(candidate.data)) {
    return null;
  }
  return {
    columns: candidate.columns.map((c) => String(c ?? "")),
    data: candidate.data.map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? "")) : []
    ),
  };
}

export function downloadDataTableCsv(
  title: string,
  table: { columns: string[]; data: string[][] }
) {
  const escapeCell = (value: string) => {
    const needsQuotes = /[",\n\r]/.test(value);
    const escaped = value.replace(/"/g, '""');
    return needsQuotes ? `"${escaped}"` : escaped;
  };
  const lines = [
    table.columns.map(escapeCell).join(","),
    ...table.data.map((row) => row.map(escapeCell).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") + ".csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
