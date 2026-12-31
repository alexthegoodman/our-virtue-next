"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import MapGL, {
  Layer,
  MapMouseEvent,
  MapRef,
  NavigationControl,
  ScaleControl,
  Source,
} from "react-map-gl/mapbox";
import type {
  ExpressionSpecification,
  FillLayerSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import {
  ArrowCounterClockwise,
  BookOpen,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  CheckCircle,
  Database,
  DownloadSimple,
  GlobeHemisphereEast,
  MagnifyingGlass,
  MapPin,
} from "@phosphor-icons/react";
import DataTableViewer from "./DataTableViewer";
import {
  AFRICA_BOUNDS,
  BROAD_SCOPE_NAMES,
  CanonicalRegionName,
  ChoroplethMetric,
  COVERAGE_STOPS,
  DATA_CATEGORIES,
  DataCategoryId,
  downloadDataTableCsv,
  formatDataTypeLabel,
  getCategoryMeta,
  getChoroplethColor,
  getDataTypeCategory,
  getSeverityLabel,
  getSeverityScore,
  isSubRegion,
  normalizeGeographicScope,
  parseDataTable,
  PovertyMapRecord,
  REGION_META,
  SEVERITY_STOPS,
  SUBREGION_NAMES,
  SubRegionName,
  summarizeRegions,
} from "@/lib/povertyMapData";
import {
  CountryProfileRecord,
  DEFAULT_COUNTRY_INDICATOR,
  downloadCountryIndicatorsCsv,
  formatCompactNumber,
  formatIndicatorValue,
  getIndicatorColor,
  getIndicatorLegendStops,
  INDICATOR_DEFINITIONS,
  INDICATOR_MAP,
  IndicatorObservationRecord,
  NO_DATA_COLOR,
} from "@/lib/povertyIndicators";
import { getRegionSlug } from "@/lib/povertyPseo";
import styles from "./PovertyMap.module.css";

type MapViewMode = "countries" | "regions";

interface PovertyMapProps {
  data: PovertyMapRecord[];
  countries?: CountryProfileRecord[];
  observations?: IndicatorObservationRecord[];
}

interface HoverInfo {
  region: SubRegionName;
  iso3: string;
  countryName: string;
  x: number;
  y: number;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

const ALL_REGIONS_ORDER: CanonicalRegionName[] = [
  ...SUBREGION_NAMES,
  ...BROAD_SCOPE_NAMES,
];

const COUNTRY_INDICATOR_GROUPS: Array<{
  title: string;
  category: Exclude<DataCategoryId, "all">;
  keys: string[];
}> = [
  {
    title: "Poverty, Food & Inequality",
    category: "poverty_ag",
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
    title: "Health, Water & Sanitation",
    category: "health",
    keys: [
      "u5_mortality",
      "maternal_mortality",
      "life_expectancy",
      "basic_water",
      "basic_sanitation",
    ],
  },
  {
    title: "Education, Energy & Digital",
    category: "other",
    keys: ["adult_literacy", "electricity_access", "internet_users", "rural_population_pct"],
  },
  {
    title: "Economy & Agriculture",
    category: "economy",
    keys: ["gdp_per_capita", "agriculture_gdp_share"],
  },
];

function buildInitialViewState() {
  return {
    longitude: 18,
    latitude: 2,
    zoom: 2.6,
  };
}

function getDrawerAwarePadding() {
  if (typeof window === "undefined") {
    return { top: 48, bottom: 48, left: 48, right: 48 };
  }
  if (window.innerWidth <= 900) {
    return { top: 36, bottom: 180, left: 28, right: 28 };
  }
  return { top: 64, bottom: 64, left: 64, right: 460 };
}

export default function PovertyMap({
  data,
  countries = [],
  observations = [],
}: PovertyMapProps) {
  const hasCountryData = countries.length > 0 && observations.length > 0;

  const mapRef = useRef<MapRef | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const [viewMode, setViewMode] = useState<MapViewMode>(
    hasCountryData ? "countries" : "regions"
  );
  const [selectedIndicator, setSelectedIndicator] = useState<string>(
    DEFAULT_COUNTRY_INDICATOR
  );
  const [selectedCountryIso, setSelectedCountryIso] = useState<string | null>(
    null
  );

  const [selectedCategory, setSelectedCategory] =
    useState<DataCategoryId>("all");
  const [selectedDataType, setSelectedDataType] = useState<string>("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [metric, setMetric] = useState<ChoroplethMetric>("severity");

  const [selectedRegion, setSelectedRegion] =
    useState<CanonicalRegionName | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [drawerSearch, setDrawerSearch] = useState("");
  const [expandedSourceIds, setExpandedSourceIds] = useState<Set<string>>(
    () => new Set()
  );

  // Lookup maps for fast country-level rendering
  const countryByIso = useMemo(() => {
    const map = new Map<string, CountryProfileRecord>();
    for (const c of countries) map.set(c.iso3, c);
    return map;
  }, [countries]);

  const observationsByCountry = useMemo(() => {
    const map = new Map<string, Map<string, IndicatorObservationRecord>>();
    for (const obs of observations) {
      if (!map.has(obs.countryIso3)) {
        map.set(obs.countryIso3, new Map());
      }
      map.get(obs.countryIso3)!.set(obs.indicatorKey, obs);
    }
    return map;
  }, [observations]);

  const indicatorByCountry = useMemo(() => {
    const map = new Map<string, IndicatorObservationRecord>();
    for (const obs of observations) {
      if (obs.indicatorKey === selectedIndicator) {
        map.set(obs.countryIso3, obs);
      }
    }
    return map;
  }, [observations, selectedIndicator]);

  const sortedCountryIsoList = useMemo(() => {
    return countries.map((c) => c.iso3);
  }, [countries]);

  // Compute subregion averages for the active indicator (contextual comparison)
  const regionIndicatorAverages = useMemo(() => {
    const totals = new Map<string, { sum: number; count: number }>();
    for (const c of countries) {
      const obs = observationsByCountry.get(c.iso3)?.get(selectedIndicator);
      if (!obs) continue;
      const entry = totals.get(c.region) ?? { sum: 0, count: 0 };
      entry.sum += obs.value;
      entry.count += 1;
      totals.set(c.region, entry);
    }
    const averages = new Map<string, number>();
    for (const [region, { sum, count }] of Array.from(totals.entries())) {
      if (count > 0) averages.set(region, sum / count);
    }
    return averages;
  }, [countries, observationsByCountry, selectedIndicator]);

  // Read deep-link query params once on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");
    const regionParam = params.get("region");
    const countryParam = params.get("country");
    const indicatorParam = params.get("indicator");
    const categoryParam = params.get("category") as DataCategoryId | null;
    const metricParam = params.get("metric");

    if (indicatorParam && INDICATOR_MAP[indicatorParam]) {
      setSelectedIndicator(indicatorParam);
    }
    if (
      categoryParam &&
      ["all", "health", "poverty_ag", "economy", "other"].includes(categoryParam)
    ) {
      setSelectedCategory(categoryParam);
    }
    if (metricParam === "severity" || metricParam === "coverage") {
      setMetric(metricParam);
    }
    if (countryParam && hasCountryData) {
      const iso = countryParam.toUpperCase();
      if (countryByIso.has(iso)) {
        setViewMode("countries");
        setSelectedCountryIso(iso);
        setSelectedRegion(null);
        return;
      }
    }
    if (regionParam) {
      const normalized = normalizeGeographicScope(regionParam);
      if (normalized) {
        setViewMode("regions");
        setSelectedRegion(normalized);
        setSelectedCountryIso(null);
        return;
      }
    }
    if (viewParam === "regions" || viewParam === "region") {
      setViewMode("regions");
    } else if (
      (viewParam === "countries" || viewParam === "country") &&
      hasCountryData
    ) {
      setViewMode("countries");
    }
  }, [countryByIso, hasCountryData]);

  // Records matching active filters (for Regions mode)
  const filteredRecords = useMemo(() => {
    return data.filter((record) => {
      if (verifiedOnly && !record.isVerified) return false;
      if (
        selectedCategory !== "all" &&
        getDataTypeCategory(record.dataType) !== selectedCategory
      ) {
        return false;
      }
      if (selectedDataType && record.dataType !== selectedDataType) {
        return false;
      }
      return true;
    });
  }, [data, verifiedOnly, selectedCategory, selectedDataType]);

  // All data summaries (for category chip counts)
  const categoryCounts = useMemo(() => {
    const counts: Record<DataCategoryId, number> = {
      all: 0,
      health: 0,
      poverty_ag: 0,
      economy: 0,
      other: 0,
    };
    for (const record of data) {
      if (verifiedOnly && !record.isVerified) continue;
      counts.all += 1;
      counts[getDataTypeCategory(record.dataType)] += 1;
    }
    return counts;
  }, [data, verifiedOnly]);

  // Available country indicators filtered by category chip
  const availableIndicators = useMemo(() => {
    if (selectedCategory === "all") return INDICATOR_DEFINITIONS;
    return INDICATOR_DEFINITIONS.filter((d) => d.category === selectedCategory);
  }, [selectedCategory]);

  // Ensure selectedIndicator stays valid when category changes in Countries mode
  useEffect(() => {
    if (
      viewMode === "countries" &&
      availableIndicators.length > 0 &&
      !availableIndicators.some((d) => d.key === selectedIndicator)
    ) {
      setSelectedIndicator(availableIndicators[0].key);
    }
  }, [availableIndicators, selectedIndicator, viewMode]);

  // Specific indicator types available for the selected category (Regions mode)
  const availableDataTypes = useMemo(() => {
    const types = new Set<string>();
    for (const record of data) {
      if (
        selectedCategory !== "all" &&
        getDataTypeCategory(record.dataType) !== selectedCategory
      ) {
        continue;
      }
      types.add(record.dataType);
    }
    return Array.from(types).sort(
      (a, b) => getSeverityScore(b) - getSeverityScore(a) || a.localeCompare(b)
    );
  }, [data, selectedCategory]);

  const regionSummaries = useMemo(
    () => summarizeRegions(filteredRecords),
    [filteredRecords]
  );

  const unmappedRecords = useMemo(() => {
    return filteredRecords.filter(
      (record) => normalizeGeographicScope(record.geographicScope) === null
    );
  }, [filteredRecords]);

  useEffect(() => {
    if (selectedDataType && !availableDataTypes.includes(selectedDataType)) {
      setSelectedDataType("");
    }
  }, [availableDataTypes, selectedDataType]);

  // Auto-expand first source when selecting a new region
  useEffect(() => {
    setDrawerSearch("");
    if (!selectedRegion) {
      setExpandedSourceIds(new Set());
      return;
    }
    const first = regionSummaries[selectedRegion]?.sources[0];
    setExpandedSourceIds(first ? new Set([first.id]) : new Set());
  }, [selectedRegion, regionSummaries]);

  const fitToAfrica = useCallback((duration = 650) => {
    mapRef.current?.fitBounds(AFRICA_BOUNDS, {
      padding: { top: 48, bottom: 56, left: 36, right: 36 },
      duration,
    });
  }, []);

  const focusRegion = useCallback((regionName: CanonicalRegionName) => {
    setViewMode("regions");
    setSelectedCountryIso(null);
    setSelectedRegion(regionName);
    setHoverInfo(null);
    const meta = REGION_META[regionName];
    mapRef.current?.fitBounds(meta.bounds, {
      padding: getDrawerAwarePadding(),
      maxZoom: meta.kind === "broad" ? 3.1 : 4.2,
      duration: 700,
    });
  }, []);

  const focusCountry = useCallback(
    (iso3: string) => {
      const country = countryByIso.get(iso3);
      if (!country) return;
      setViewMode("countries");
      setSelectedRegion(null);
      setSelectedCountryIso(iso3);
      setHoverInfo(null);
      const regionMeta = REGION_META[country.region as CanonicalRegionName];
      if (regionMeta) {
        mapRef.current?.fitBounds(regionMeta.bounds, {
          padding: getDrawerAwarePadding(),
          maxZoom: 4.5,
          duration: 650,
        });
      }
    },
    [countryByIso]
  );

  const clearSelection = useCallback(() => {
    setSelectedRegion(null);
    setSelectedCountryIso(null);
    fitToAfrica(600);
  }, [fitToAfrica]);

  const switchViewMode = useCallback(
    (nextMode: MapViewMode) => {
      setViewMode(nextMode);
      setHoverInfo(null);
      if (nextMode === "countries") {
        setSelectedRegion(null);
      } else {
        setSelectedCountryIso(null);
      }
    },
    []
  );

  // Sync Mapbox country label opacity with view mode
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !mapLoaded) return;
    try {
      if (map.getLayer("country-label")) {
        map.setPaintProperty(
          "country-label",
          "text-opacity",
          viewMode === "countries" ? 0.68 : 0.32
        );
      }
    } catch {
      // Ignore
    }
  }, [viewMode, mapLoaded]);

  // Keyboard Escape closes whichever drawer is open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (selectedRegion || selectedCountryIso)) {
        clearSelection();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedRegion, selectedCountryIso, clearSelection]);

  const handleMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      const layersToMute = [
        "poi-label",
        "transit-label",
        "road-label",
        "road-number-shield",
        "road-exit-shield",
        "natural-point-label",
        "natural-line-label",
        "water-point-label",
        "water-line-label",
      ];
      for (const layerId of layersToMute) {
        try {
          if (map.getLayer(layerId)) {
            map.setLayoutProperty(layerId, "visibility", "none");
          }
        } catch {
          // Ignore
        }
      }
      try {
        if (map.getLayer("water")) {
          map.setPaintProperty("water", "fill-color", "#d8e4ea");
        }
      } catch {
        // Ignore
      }
      try {
        if (map.getLayer("land")) {
          map.setPaintProperty("land", "background-color", "#f4f1ea");
        }
      } catch {
        // Ignore
      }
      try {
        if (map.getLayer("country-label")) {
          map.setPaintProperty(
            "country-label",
            "text-opacity",
            viewMode === "countries" ? 0.68 : 0.32
          );
        }
      } catch {
        // Ignore
      }
    }

    fitToAfrica(0);
    setMapLoaded(true);
  }, [fitToAfrica, viewMode]);

  // Build dynamic choropleth fill expression (Regions or Countries)
  const fillLayerStyle = useMemo<FillLayerSpecification>(() => {
    const hoveredRegion = hoverInfo?.region || "";
    const hoveredIso = hoverInfo?.iso3 || "";

    if (viewMode === "countries") {
      const pairs: string[] = [];
      for (const c of countries) {
        const obs = indicatorByCountry.get(c.iso3);
        pairs.push(
          c.iso3,
          getIndicatorColor(selectedIndicator, obs?.value ?? null)
        );
      }

      const colorExpression: ExpressionSpecification =
        pairs.length > 0
          ? ["match", ["get", "iso3"], ...pairs, NO_DATA_COLOR]
          : ["literal", NO_DATA_COLOR];

      let opacityExpression: number | ExpressionSpecification = 0.9;
      if (selectedCountryIso) {
        opacityExpression = [
          "case",
          ["==", ["get", "iso3"], selectedCountryIso],
          0.98,
          ["==", ["get", "iso3"], hoveredIso],
          0.9,
          0.46,
        ];
      } else if (hoveredIso) {
        opacityExpression = [
          "case",
          ["==", ["get", "iso3"], hoveredIso],
          0.98,
          0.8,
        ];
      }

      return {
        id: "africa-regions-fill",
        type: "fill",
        source: "africa-regions",
        paint: {
          "fill-color": colorExpression,
          "fill-opacity": opacityExpression,
          "fill-color-transition": { duration: 240 },
          "fill-opacity-transition": { duration: 160 },
        },
      };
    }

    const colorExpression: ExpressionSpecification = [
      "match",
      ["get", "region"],
      ...SUBREGION_NAMES.flatMap((name) => [
        name,
        getChoroplethColor(regionSummaries[name], metric),
      ]),
      NO_DATA_COLOR,
    ];

    const isBroadSubSaharan = selectedRegion === "Sub-Saharan Africa";
    const isBroadContinental = selectedRegion === "Continental Africa";

    let opacityExpression: number | ExpressionSpecification = 0.85;
    if (selectedRegion) {
      if (isBroadContinental) {
        opacityExpression = [
          "case",
          ["==", ["get", "region"], hoveredRegion],
          0.95,
          0.88,
        ];
      } else if (isBroadSubSaharan) {
        opacityExpression = [
          "case",
          ["==", ["get", "isSubSaharan"], true],
          0.92,
          ["==", ["get", "region"], hoveredRegion],
          0.72,
          0.35,
        ];
      } else {
        opacityExpression = [
          "case",
          ["==", ["get", "region"], selectedRegion],
          0.95,
          ["==", ["get", "region"], hoveredRegion],
          0.82,
          0.42,
        ];
      }
    } else if (hoveredRegion) {
      opacityExpression = [
        "case",
        ["==", ["get", "region"], hoveredRegion],
        0.95,
        0.74,
      ];
    }

    return {
      id: "africa-regions-fill",
      type: "fill",
      source: "africa-regions",
      paint: {
        "fill-color": colorExpression,
        "fill-opacity": opacityExpression,
        "fill-color-transition": { duration: 260 },
        "fill-opacity-transition": { duration: 180 },
      },
    };
  }, [
    viewMode,
    countries,
    indicatorByCountry,
    selectedIndicator,
    selectedCountryIso,
    regionSummaries,
    metric,
    selectedRegion,
    hoverInfo?.region,
    hoverInfo?.iso3,
  ]);

  const countryBorderLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: "africa-country-borders",
      type: "line",
      source: "africa-regions",
      paint: {
        "line-color": "#faf8f4",
        "line-width": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2,
          viewMode === "countries" ? 0.75 : 0.55,
          5,
          1.2,
        ],
        "line-opacity": viewMode === "countries" ? 0.85 : 0.65,
      },
    }),
    [viewMode]
  );

  const regionHighlightLayer = useMemo<LineLayerSpecification>(() => {
    if (viewMode === "countries") {
      const hoveredIso = hoverInfo?.iso3 || "";
      const activeIso = selectedCountryIso || "";
      return {
        id: "africa-region-highlight",
        type: "line",
        source: "africa-regions",
        paint: {
          "line-color": [
            "case",
            [
              "any",
              ["==", ["get", "iso3"], activeIso],
              ["==", ["get", "iso3"], hoveredIso],
            ],
            "#1f1b16",
            "rgba(0,0,0,0)",
          ],
          "line-width": [
            "case",
            ["==", ["get", "iso3"], activeIso],
            2.2,
            ["==", ["get", "iso3"], hoveredIso],
            1.4,
            0.8,
          ],
          "line-opacity": 0.75,
        },
      };
    }

    const activeSubRegion =
      selectedRegion && isSubRegion(selectedRegion) ? selectedRegion : "";
    const hoveredRegion = hoverInfo?.region || "";

    return {
      id: "africa-region-highlight",
      type: "line",
      source: "africa-regions",
      paint: {
        "line-color": [
          "case",
          [
            "any",
            ["==", ["get", "region"], activeSubRegion],
            ["==", ["get", "region"], hoveredRegion],
            ...(selectedRegion === "Continental Africa"
              ? [true]
              : selectedRegion === "Sub-Saharan Africa"
                ? [["==", ["get", "isSubSaharan"], true]]
                : []),
          ],
          "#2c2419",
          "rgba(0,0,0,0)",
        ],
        "line-width": [
          "case",
          ["==", ["get", "region"], activeSubRegion],
          1.6,
          ["==", ["get", "region"], hoveredRegion],
          1.2,
          0.9,
        ],
        "line-opacity": 0.45,
      },
    };
  }, [viewMode, selectedCountryIso, selectedRegion, hoverInfo?.region, hoverInfo?.iso3]);

  const regionLabelsGeoJson = useMemo(() => {
    return {
      type: "FeatureCollection" as const,
      features: SUBREGION_NAMES.map((name) => {
        const summary = regionSummaries[name];
        const countText =
          summary.sourceCount === 1
            ? "1 source"
            : `${summary.sourceCount} sources`;
        const metricText =
          summary.sourceCount === 0
            ? "No data"
            : metric === "severity"
              ? `${getSeverityLabel(summary.maxSeverity)} · ${countText}`
              : countText;

        return {
          type: "Feature" as const,
          properties: {
            region: name,
            title: name,
            subtitle: metricText,
            count: summary.sourceCount,
          },
          geometry: {
            type: "Point" as const,
            coordinates: REGION_META[name].center,
          },
        };
      }),
    };
  }, [regionSummaries, metric]);

  const regionLabelLayer = useMemo<SymbolLayerSpecification>(
    () => ({
      id: "africa-region-labels",
      type: "symbol",
      source: "africa-region-labels",
      layout: {
        visibility: viewMode === "regions" ? "visible" : "none",
        "text-field": [
          "format",
          ["get", "title"],
          {
            "font-scale": 1.05,
            "text-font": ["literal", ["Open Sans Bold", "Arial Unicode MS Bold"]],
          },
          "\n",
          {},
          ["get", "subtitle"],
          {
            "font-scale": 0.82,
            "text-font": [
              "literal",
              ["Open Sans Regular", "Arial Unicode MS Regular"],
            ],
          },
        ],
        "text-size": ["interpolate", ["linear"], ["zoom"], 2, 11.5, 4, 14],
        "text-anchor": "center",
        "text-allow-overlap": true,
        "text-ignore-placement": true,
        "text-line-height": 1.25,
      },
      paint: {
        "text-color": "#1f1b16",
        "text-halo-color": "rgba(255, 253, 248, 0.94)",
        "text-halo-width": 2,
        "text-halo-blur": 0.4,
      },
    }),
    [viewMode]
  );

  const handleMouseMove = useCallback((event: MapMouseEvent) => {
    const feature = event.features?.[0];
    const map = mapRef.current?.getMap();
    if (!feature?.properties?.region) {
      setHoverInfo(null);
      if (map) map.getCanvas().style.cursor = "";
      return;
    }

    if (map) map.getCanvas().style.cursor = "pointer";
    setHoverInfo({
      region: feature.properties.region as SubRegionName,
      iso3: String(feature.properties.iso3 || ""),
      countryName: String(feature.properties.name || ""),
      x: event.point.x,
      y: event.point.y,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoverInfo(null);
    const map = mapRef.current?.getMap();
    if (map) map.getCanvas().style.cursor = "";
  }, []);

  const handleMapClick = useCallback(
    (event: MapMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature?.properties?.region) {
        if (selectedRegion || selectedCountryIso) {
          clearSelection();
        }
        return;
      }

      if (viewMode === "countries" && feature.properties.iso3) {
        const iso = String(feature.properties.iso3);
        if (selectedCountryIso === iso) return;
        focusCountry(iso);
        return;
      }

      const clickedRegion = feature.properties.region as SubRegionName;
      if (selectedRegion === clickedRegion) return;
      focusRegion(clickedRegion);
    },
    [viewMode, selectedRegion, selectedCountryIso, clearSelection, focusRegion, focusCountry]
  );

  const toggleSourceExpanded = (id: string) => {
    setExpandedSourceIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const activeSummary =
    viewMode === "regions" && selectedRegion
      ? regionSummaries[selectedRegion]
      : null;

  const activeDrawerSources = useMemo(() => {
    if (!activeSummary) return [];
    const q = drawerSearch.trim().toLowerCase();
    if (!q) return activeSummary.sources;
    return activeSummary.sources.filter((s) => {
      return (
        s.title.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.sourceOrg || "").toLowerCase().includes(q) ||
        formatDataTypeLabel(s.dataType).toLowerCase().includes(q)
      );
    });
  }, [activeSummary, drawerSearch]);

  const activeCountry =
    viewMode === "countries" && selectedCountryIso
      ? countryByIso.get(selectedCountryIso) ?? null
      : null;
  const activeCountryObsMap = activeCountry
    ? observationsByCountry.get(activeCountry.iso3)
    : undefined;
  const activeCountryObsList = useMemo(() => {
    if (!activeCountryObsMap) return [];
    return Array.from(activeCountryObsMap.values());
  }, [activeCountryObsMap]);
  const activeIndicatorDef = INDICATOR_MAP[selectedIndicator];
  const activeCountryHeadlineObs = activeCountryObsMap?.get(selectedIndicator);
  const activeCountryRegionAvg = activeCountry
    ? regionIndicatorAverages.get(activeCountry.region)
    : undefined;

  const stepRegion = (direction: -1 | 1) => {
    const currentIdx = selectedRegion
      ? ALL_REGIONS_ORDER.indexOf(selectedRegion)
      : 0;
    const nextIdx =
      (currentIdx + direction + ALL_REGIONS_ORDER.length) %
      ALL_REGIONS_ORDER.length;
    focusRegion(ALL_REGIONS_ORDER[nextIdx]);
  };

  const stepCountry = (direction: -1 | 1) => {
    if (sortedCountryIsoList.length === 0) return;
    const currentIdx = selectedCountryIso
      ? sortedCountryIsoList.indexOf(selectedCountryIso)
      : 0;
    const nextIdx =
      (currentIdx + direction + sortedCountryIsoList.length) %
      sortedCountryIsoList.length;
    focusCountry(sortedCountryIsoList[nextIdx]);
  };

  const legendStops =
    viewMode === "countries"
      ? getIndicatorLegendStops(selectedIndicator)
      : metric === "severity"
        ? SEVERITY_STOPS
        : COVERAGE_STOPS;

  const hoveredSummary = hoverInfo ? regionSummaries[hoverInfo.region] : null;
  const hoveredCountryObs =
    hoverInfo && viewMode === "countries"
      ? indicatorByCountry.get(hoverInfo.iso3)
      : undefined;

  const countryCoverageCount = indicatorByCountry.size;

  if (!MAPBOX_TOKEN) {
    return (
      <div className={styles.error}>
        <h3>Map Configuration Error</h3>
        <p>
          Mapbox access token is required. Please set{" "}
          <code>NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in your environment
          variables.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {/* Filter & View-Mode Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarRow}>
          <div className={styles.chipGroup} role="group" aria-label="Filter by topic">
            {DATA_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`${styles.categoryChip} ${
                    isActive ? styles.categoryChipActive : ""
                  }`}
                >
                  <span
                    className={styles.categoryDot}
                    style={{ backgroundColor: category.color }}
                  />
                  <span>{category.label}</span>
                  {viewMode === "regions" && (
                    <span className={styles.chipCount}>
                      {categoryCounts[category.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className={styles.toolbarRightCluster}>
            {hasCountryData && (
              <div
                className={styles.segmented}
                role="group"
                aria-label="Map granularity"
              >
                <button
                  type="button"
                  onClick={() => switchViewMode("countries")}
                  className={`${styles.segmentBtn} ${
                    viewMode === "countries" ? styles.segmentBtnActive : ""
                  }`}
                >
                  Countries
                </button>
                <button
                  type="button"
                  onClick={() => switchViewMode("regions")}
                  className={`${styles.segmentBtn} ${
                    viewMode === "regions" ? styles.segmentBtnActive : ""
                  }`}
                >
                  Regions
                </button>
              </div>
            )}

            <div
              className={styles.broadScopeGroup}
              role="group"
              aria-label="Continental and Sub-Saharan data"
            >
              {BROAD_SCOPE_NAMES.map((scopeName) => {
                const summary = regionSummaries[scopeName];
                const isActive =
                  viewMode === "regions" && selectedRegion === scopeName;
                return (
                  <button
                    key={scopeName}
                    type="button"
                    onClick={() =>
                      isActive ? clearSelection() : focusRegion(scopeName)
                    }
                    className={`${styles.broadScopePill} ${
                      isActive ? styles.broadScopePillActive : ""
                    }`}
                  >
                    <GlobeHemisphereEast
                      size={15}
                      weight={isActive ? "fill" : "regular"}
                    />
                    <span>{scopeName}</span>
                    <span className={styles.broadScopeCount}>
                      {summary.sourceCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={styles.toolbarSecondary}>
          <div className={styles.controlCluster}>
            {viewMode === "countries" ? (
              <>
                <select
                  aria-label="Select country indicator"
                  value={selectedIndicator}
                  onChange={(e) => setSelectedIndicator(e.target.value)}
                  className={styles.indicatorSelectWide}
                >
                  {availableIndicators.map((def) => (
                    <option key={def.key} value={def.key}>
                      {def.label}
                    </option>
                  ))}
                </select>
                <span className={styles.coverageNote}>
                  {countryCoverageCount} of {countries.length} countries reported
                </span>
              </>
            ) : (
              <>
                <div
                  className={styles.segmented}
                  role="group"
                  aria-label="Shading metric"
                >
                  <button
                    type="button"
                    onClick={() => setMetric("severity")}
                    className={`${styles.segmentBtn} ${
                      metric === "severity" ? styles.segmentBtnActive : ""
                    }`}
                  >
                    Severity
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetric("coverage")}
                    className={`${styles.segmentBtn} ${
                      metric === "coverage" ? styles.segmentBtnActive : ""
                    }`}
                  >
                    Source Count
                  </button>
                </div>

                <select
                  aria-label="Filter by specific indicator"
                  value={selectedDataType}
                  onChange={(e) => setSelectedDataType(e.target.value)}
                  className={styles.indicatorSelect}
                >
                  <option value="">
                    All indicators ({availableDataTypes.length})
                  </option>
                  {availableDataTypes.map((type) => (
                    <option key={type} value={type}>
                      {formatDataTypeLabel(type)}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setVerifiedOnly((prev) => !prev)}
                  className={`${styles.togglePill} ${
                    verifiedOnly ? styles.togglePillActive : ""
                  }`}
                  aria-pressed={verifiedOnly}
                >
                  <CheckCircle
                    size={15}
                    weight={verifiedOnly ? "fill" : "regular"}
                  />
                  Verified only
                </button>
              </>
            )}
          </div>

          <div className={styles.quickRegionJump}>
            <span className={styles.jumpLabel}>Jump:</span>
            {SUBREGION_NAMES.map((name) => {
              const isActive =
                viewMode === "regions" && selectedRegion === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    if (viewMode === "countries") {
                      mapRef.current?.fitBounds(REGION_META[name].bounds, {
                        padding: getDrawerAwarePadding(),
                        maxZoom: 4.2,
                        duration: 650,
                      });
                    } else {
                      focusRegion(name);
                    }
                  }}
                  className={`${styles.jumpBtn} ${
                    isActive ? styles.jumpBtnActive : ""
                  }`}
                >
                  {name.replace(" Africa", "")}
                </button>
              );
            })}
            {unmappedRecords.length > 0 && viewMode === "regions" && (
              <span
                className={styles.unmappedBadge}
                title={unmappedRecords.map((r) => r.geographicScope).join(", ")}
              >
                {unmappedRecords.length} outside Africa
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Map Stage */}
      <div className={styles.mapStage} ref={stageRef}>
        {!mapLoaded && (
          <div className={styles.loadingOverlay}>
            <div className={styles.loadingSpinner} />
            <p>Loading Africa poverty map...</p>
          </div>
        )}

        <MapGL
          ref={mapRef}
          initialViewState={buildInitialViewState()}
          onLoad={handleMapLoad}
          style={{ width: "100%", height: "100%" }}
          mapStyle="mapbox://styles/mapbox/light-v11"
          mapboxAccessToken={MAPBOX_TOKEN}
          interactiveLayerIds={["africa-regions-fill"]}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleMapClick}
          minZoom={1.6}
          maxZoom={7}
          dragRotate={false}
          pitchWithRotate={false}
        >
          <Source
            id="africa-regions"
            type="geojson"
            data="/geo/africa-regions.geojson"
          >
            <Layer {...fillLayerStyle} />
            <Layer {...countryBorderLayer} />
            <Layer {...regionHighlightLayer} />
          </Source>

          <Source
            id="africa-region-labels"
            type="geojson"
            data={regionLabelsGeoJson}
          >
            <Layer {...regionLabelLayer} />
          </Source>

          <NavigationControl position="top-left" showCompass={false} />
          <ScaleControl position="bottom-right" unit="metric" />
        </MapGL>

        {/* Reset View Button */}
        <button
          type="button"
          onClick={() => {
            setSelectedRegion(null);
            setSelectedCountryIso(null);
            fitToAfrica(600);
          }}
          className={styles.resetViewBtn}
          title="Reset view to Africa"
        >
          <ArrowCounterClockwise size={15} />
          <span>Reset view</span>
        </button>

        {/* Hover Tooltip (desktop pointer) */}
        {hoverInfo &&
          (() => {
            const stageWidth = stageRef.current?.clientWidth || 800;
            const stageHeight = stageRef.current?.clientHeight || 600;
            const hasDrawer = Boolean(selectedRegion || selectedCountryIso);
            const maxLeft = Math.max(12, stageWidth - (hasDrawer ? 700 : 276));
            const left =
              hoverInfo.x + 16 > maxLeft
                ? Math.max(12, hoverInfo.x - 252)
                : hoverInfo.x + 16;
            const top = Math.min(
              Math.max(hoverInfo.y - 12, 12),
              Math.max(12, stageHeight - 135)
            );

            if (viewMode === "countries") {
              return (
                <div className={styles.tooltip} style={{ left, top }}>
                  <div className={styles.tooltipHeader}>
                    <span className={styles.tooltipRegion}>
                      {hoverInfo.countryName || hoverInfo.iso3}
                    </span>
                    {hoveredCountryObs && (
                      <span className={styles.tooltipTier}>
                        {hoveredCountryObs.isEstimate ? "Estimate" : "Survey"}
                      </span>
                    )}
                  </div>
                  <div className={styles.tooltipCountry}>{hoverInfo.region}</div>
                  {hoveredCountryObs ? (
                    <>
                      <div className={styles.tooltipValue}>
                        {formatIndicatorValue(
                          hoveredCountryObs.value,
                          selectedIndicator
                        )}
                      </div>
                      <div className={styles.tooltipHint}>
                        {activeIndicatorDef?.shortLabel} ·{" "}
                        {hoveredCountryObs.year} · {hoveredCountryObs.sourceOrg}
                      </div>
                    </>
                  ) : (
                    <div className={styles.tooltipHint}>
                      No reported value for this indicator · Click for profile
                    </div>
                  )}
                </div>
              );
            }

            if (!hoveredSummary) return null;
            return (
              <div className={styles.tooltip} style={{ left, top }}>
                <div className={styles.tooltipHeader}>
                  <span className={styles.tooltipRegion}>
                    {hoverInfo.region}
                  </span>
                  {hoveredSummary.sourceCount > 0 && (
                    <span className={styles.tooltipTier}>
                      {metric === "severity"
                        ? getSeverityLabel(hoveredSummary.maxSeverity)
                        : `${hoveredSummary.sourceCount} ${
                            hoveredSummary.sourceCount === 1
                              ? "source"
                              : "sources"
                          }`}
                    </span>
                  )}
                </div>
                {hoverInfo.countryName && (
                  <div className={styles.tooltipCountry}>
                    {hoverInfo.countryName}
                  </div>
                )}
                <div className={styles.tooltipStats}>
                  <span>
                    <strong>{hoveredSummary.sourceCount}</strong>{" "}
                    {hoveredSummary.sourceCount === 1 ? "dataset" : "datasets"}
                  </span>
                  <span>·</span>
                  <span>
                    <strong>{hoveredSummary.verifiedCount}</strong> verified
                  </span>
                  {metric === "severity" && hoveredSummary.sourceCount > 0 && (
                    <>
                      <span>·</span>
                      <span>Priority {hoveredSummary.maxSeverity}</span>
                    </>
                  )}
                </div>
                {hoveredSummary.topCategory && (
                  <div className={styles.tooltipHint}>
                    Top topic:{" "}
                    {getCategoryMeta(hoveredSummary.topCategory).label} · Click
                    to inspect
                  </div>
                )}
              </div>
            );
          })()}

        {/* Compact Floating Legend */}
        <div className={styles.legendCard}>
          <div className={styles.legendTitle}>
            {viewMode === "countries"
              ? activeIndicatorDef?.shortLabel || "Indicator"
              : metric === "severity"
                ? "Priority / Severity Score"
                : "Data Sources per Region"}
          </div>
          <div className={styles.legendRamp}>
            {legendStops.map((stop) => (
              <div key={stop.label} className={styles.legendStop}>
                <span
                  className={styles.legendSwatch}
                  style={{ backgroundColor: stop.color }}
                />
                <span className={styles.legendLabel}>{stop.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Country Inspector Drawer */}
        {activeCountry && (
          <aside
            className={styles.drawer}
            aria-label={`${activeCountry.name} indicators`}
          >
            <div className={styles.drawerHeader}>
              <div className={styles.drawerHeaderTop}>
                <div className={styles.drawerBadge}>
                  <MapPin size={13} weight="fill" />
                  <span>{activeCountry.region}</span>
                </div>
                <div className={styles.drawerHeaderActions}>
                  <button
                    type="button"
                    onClick={() => stepCountry(-1)}
                    className={styles.iconBtn}
                    title="Previous country"
                    aria-label="Previous country"
                  >
                    <CaretLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepCountry(1)}
                    className={styles.iconBtn}
                    title="Next country"
                    aria-label="Next country"
                  >
                    <CaretRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className={styles.iconBtn}
                    title="Close panel"
                    aria-label="Close panel"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M4 4l8 8M12 4l-8 8" />
                    </svg>
                  </button>
                </div>
              </div>

              <h2 className={styles.drawerTitle}>{activeCountry.name}</h2>
              <p className={styles.drawerDesc}>
                {activeCountry.isSubSaharan
                  ? "Sub-Saharan Africa"
                  : "North Africa"}{" "}
                · ISO {activeCountry.iso3}
              </p>

              <div className={styles.drawerStats}>
                <div className={styles.drawerStat}>
                  <span className={styles.drawerStatVal}>
                    {activeCountry.population
                      ? formatCompactNumber(activeCountry.population)
                      : "—"}
                  </span>
                  <span className={styles.drawerStatLbl}>Population</span>
                </div>
                <div className={styles.drawerStat}>
                  <span className={styles.drawerStatVal}>
                    {activeCountry.gdpPerCapita
                      ? `$${Math.round(activeCountry.gdpPerCapita).toLocaleString("en-US")}`
                      : "—"}
                  </span>
                  <span className={styles.drawerStatLbl}>GDP / Capita</span>
                </div>
                <div className={styles.drawerStat}>
                  <span className={styles.drawerStatVal}>
                    {activeCountryObsList.length}
                  </span>
                  <span className={styles.drawerStatLbl}>Indicators</span>
                </div>
              </div>
            </div>

            <div className={styles.drawerBody}>
              {/* Active Headline Metric Card */}
              {activeIndicatorDef && (
                <div className={styles.headlineCard}>
                  <span className={styles.headlineLabel}>
                    {activeIndicatorDef.label}
                  </span>
                  {activeCountryHeadlineObs ? (
                    <>
                      <div className={styles.headlineValueRow}>
                        <span className={styles.headlineValue}>
                          {formatIndicatorValue(
                            activeCountryHeadlineObs.value,
                            activeIndicatorDef.key
                          )}
                        </span>
                        <span
                          className={
                            activeCountryHeadlineObs.isEstimate
                              ? styles.estimateBadge
                              : styles.surveyBadge
                          }
                        >
                          {activeCountryHeadlineObs.isEstimate
                            ? `Estimate · ${activeCountryHeadlineObs.year}`
                            : `Survey · ${activeCountryHeadlineObs.year}`}
                        </span>
                      </div>
                      {activeCountryRegionAvg !== undefined && (
                        <p className={styles.headlineComparison}>
                          {activeCountry.region} avg:{" "}
                          <strong>
                            {formatIndicatorValue(
                              activeCountryRegionAvg,
                              activeIndicatorDef.key
                            )}
                          </strong>{" "}
                          (
                          {activeCountryHeadlineObs.value >=
                          activeCountryRegionAvg
                            ? "+"
                            : ""}
                          {(
                            activeCountryHeadlineObs.value -
                            activeCountryRegionAvg
                          ).toFixed(activeIndicatorDef.decimals ?? 1)}{" "}
                          {activeIndicatorDef.unit === "%"
                            ? "pp"
                            : activeIndicatorDef.unit}
                          )
                        </p>
                      )}
                      <a
                        href={activeCountryHeadlineObs.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.sourceLinkBtn}
                      >
                        {activeCountryHeadlineObs.sourceOrg} ↗
                      </a>
                    </>
                  ) : (
                    <p className={styles.headlineEmpty}>
                      No verified value reported yet for{" "}
                      {activeIndicatorDef.shortLabel}.
                    </p>
                  )}
                </div>
              )}

              {/* Grouped Country Indicator Lists */}
              {activeCountryObsList.length === 0 ? (
                <div className={styles.emptyDrawer}>
                  <Database size={28} />
                  <p>
                    Quantitative indicators are not yet available for{" "}
                    {activeCountry.name}. View its regional datasets instead.
                  </p>
                </div>
              ) : (
                COUNTRY_INDICATOR_GROUPS.map((group) => {
                  const items = group.keys
                    .map((key) => activeCountryObsMap?.get(key))
                    .filter(
                      (obs): obs is IndicatorObservationRecord => Boolean(obs)
                    );
                  if (items.length === 0) return null;
                  return (
                    <section key={group.title} className={styles.indicatorGroup}>
                      <h3 className={styles.indicatorGroupTitle}>
                        {group.title}
                      </h3>
                      <div className={styles.indicatorList}>
                        {items.map((obs) => {
                          const isSelectedRow =
                            obs.indicatorKey === selectedIndicator;
                          return (
                            <button
                              key={obs.id}
                              type="button"
                              onClick={() =>
                                setSelectedIndicator(obs.indicatorKey)
                              }
                              className={`${styles.indicatorRow} ${
                                isSelectedRow ? styles.indicatorRowActive : ""
                              }`}
                            >
                              <div className={styles.indicatorRowLeft}>
                                <span className={styles.indicatorRowName}>
                                  {INDICATOR_MAP[obs.indicatorKey]?.shortLabel ||
                                    obs.label}
                                </span>
                                <span className={styles.indicatorRowMeta}>
                                  {obs.year} ·{" "}
                                  {obs.isEstimate ? "Estimate" : "Survey"} ·{" "}
                                  {obs.sourceOrg}
                                </span>
                              </div>
                              <span className={styles.indicatorRowVal}>
                                {formatIndicatorValue(
                                  obs.value,
                                  obs.indicatorKey
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })
              )}

              {/* Actions: Profile + CSV + Switch to Regional Sources */}
              <div className={styles.countryDrawerActions}>
                <Link
                  href={`/poverty-data/countries/${activeCountry.slug}`}
                  className={styles.footerScopeBtn}
                >
                  Full {activeCountry.name} Profile →
                </Link>
                {activeCountryObsList.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadCountryIndicatorsCsv(
                        activeCountry.name,
                        activeCountryObsList
                      )
                    }
                    className={styles.csvBtn}
                  >
                    <DownloadSimple size={14} />
                    CSV
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const normalized = normalizeGeographicScope(
                      activeCountry.region
                    );
                    if (normalized) focusRegion(normalized);
                  }}
                  className={styles.footerScopeBtn}
                >
                  {activeCountry.region} Reports
                </button>
              </div>

              {/* Mission Tie-In */}
              <div className={styles.missionCard}>
                <div className={styles.missionCardHead}>
                  <BookOpen size={14} weight="fill" />
                  <span>Reflect &amp; Act</span>
                </div>
                <p>
                  Behind every statistic is a family made in God&apos;s image.
                  Read{" "}
                  <Link href="/salvation/be-generous">Be Generous</Link> or{" "}
                  <Link href="/blog/scripture-under-bamboo-stalks">
                    Scripture Under Bamboo Stalks
                  </Link>
                  .
                </p>
              </div>
            </div>
          </aside>
        )}

        {/* Regional Slide-Over Drawer / Mobile Bottom Sheet */}
        {activeSummary && (
          <aside
            className={styles.drawer}
            aria-label={`${activeSummary.name} data sources`}
          >
            <div className={styles.drawerHeader}>
              <div className={styles.drawerHeaderTop}>
                <div className={styles.drawerBadge}>
                  {activeSummary.meta.kind === "broad" ? (
                    <GlobeHemisphereEast size={13} weight="fill" />
                  ) : (
                    <MapPin size={13} weight="fill" />
                  )}
                  <span>
                    {activeSummary.meta.kind === "broad"
                      ? "Broad Regional Overview"
                      : "African Subregion"}
                  </span>
                </div>
                <div className={styles.drawerHeaderActions}>
                  <button
                    type="button"
                    onClick={() => stepRegion(-1)}
                    className={styles.iconBtn}
                    title="Previous region"
                    aria-label="Previous region"
                  >
                    <CaretLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepRegion(1)}
                    className={styles.iconBtn}
                    title="Next region"
                    aria-label="Next region"
                  >
                    <CaretRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className={styles.iconBtn}
                    title="Close panel"
                    aria-label="Close panel"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M4 4l8 8M12 4l-8 8" />
                    </svg>
                  </button>
                </div>
              </div>

              <h2 className={styles.drawerTitle}>{activeSummary.name}</h2>
              <p className={styles.drawerDesc}>
                {activeSummary.meta.description}
              </p>

              <div className={styles.drawerStats}>
                <div className={styles.drawerStat}>
                  <span className={styles.drawerStatVal}>
                    {activeSummary.sourceCount}
                  </span>
                  <span className={styles.drawerStatLbl}>Sources</span>
                </div>
                <div className={styles.drawerStat}>
                  <span className={styles.drawerStatVal}>
                    {activeSummary.verifiedCount}
                  </span>
                  <span className={styles.drawerStatLbl}>Verified</span>
                </div>
                <div className={styles.drawerStat}>
                  <span className={styles.drawerStatVal}>
                    {activeSummary.sourceCount > 0
                      ? getSeverityLabel(activeSummary.maxSeverity)
                      : "—"}
                  </span>
                  <span className={styles.drawerStatLbl}>Peak Priority</span>
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <Link
                  href={`/poverty-data/regions/${getRegionSlug(activeSummary.name)}`}
                  className={styles.footerScopeBtn}
                >
                  Open Full {activeSummary.name} Brief →
                </Link>
              </div>
            </div>

            {activeSummary.sources.length > 1 && (
              <div className={styles.drawerSearchWrap}>
                <MagnifyingGlass
                  size={15}
                  className={styles.drawerSearchIcon}
                />
                <input
                  type="search"
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  placeholder="Filter sources in this region..."
                  className={styles.drawerSearchInput}
                />
              </div>
            )}

            <div className={styles.drawerBody}>
              {activeDrawerSources.length === 0 ? (
                <div className={styles.emptyDrawer}>
                  <Database size={28} />
                  <p>No datasets match the current filters for this region.</p>
                  <button
                    type="button"
                    className={styles.clearFilterBtn}
                    onClick={() => {
                      setSelectedCategory("all");
                      setSelectedDataType("");
                      setVerifiedOnly(false);
                      setDrawerSearch("");
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                activeDrawerSources.map((source) => {
                  const category = getCategoryMeta(
                    getDataTypeCategory(source.dataType)
                  );
                  const table = parseDataTable(source.dataTable);
                  const isExpanded = expandedSourceIds.has(source.id);

                  return (
                    <article key={source.id} className={styles.sourceCard}>
                      <div className={styles.sourceMetaTop}>
                        <span
                          className={styles.sourceCategoryTag}
                          style={{
                            color: category.color,
                            backgroundColor: `${category.color}14`,
                          }}
                        >
                          {formatDataTypeLabel(source.dataType)}
                        </span>
                        {source.isVerified && (
                          <span className={styles.verifiedTag}>
                            <CheckCircle size={12} weight="fill" />
                            Verified
                          </span>
                        )}
                      </div>

                      <h3 className={styles.sourceTitle}>
                        {source.slug ? (
                          <Link
                            href={`/poverty-data/datasets/${source.slug}`}
                            style={{ color: "inherit", textDecoration: "none" }}
                          >
                            {source.title}
                          </Link>
                        ) : (
                          source.title
                        )}
                      </h3>

                      <div className={styles.sourceSubMeta}>
                        {source.sourceOrg && <span>{source.sourceOrg}</span>}
                        {source.sourceOrg && source.timeRange && <span>·</span>}
                        {source.timeRange && <span>{source.timeRange}</span>}
                      </div>

                      {source.description && (
                        <p className={styles.sourceDesc}>{source.description}</p>
                      )}

                      {table && (
                        <div className={styles.tableAccordion}>
                          <button
                            type="button"
                            onClick={() => toggleSourceExpanded(source.id)}
                            className={styles.tableToggleBtn}
                          >
                            <span>
                              {isExpanded ? "Hide" : "View"} data table (
                              {table.data.length} rows)
                            </span>
                            {isExpanded ? (
                              <CaretUp size={14} />
                            ) : (
                              <CaretDown size={14} />
                            )}
                          </button>

                          {isExpanded && (
                            <div className={styles.tableContainer}>
                              <DataTableViewer dataTable={table} />
                            </div>
                          )}
                        </div>
                      )}

                      <div className={styles.sourceActions}>
                        <a
                          href={source.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.sourceLinkBtn}
                        >
                          View Original Source ↗
                        </a>
                        {table && (
                          <button
                            type="button"
                            onClick={() =>
                              downloadDataTableCsv(source.title, table)
                            }
                            className={styles.csvBtn}
                          >
                            <DownloadSimple size={14} />
                            CSV
                          </button>
                        )}
                      </div>

                      {source.submissionNotes && (
                        <p className={styles.sourceNote}>
                          Note: {source.submissionNotes}
                        </p>
                      )}
                    </article>
                  );
                })
              )}

              {activeSummary.meta.kind === "subregion" && (
                <div className={styles.broadScopeFooter}>
                  <span className={styles.broadScopeFooterLabel}>
                    Also explore broader regional reports:
                  </span>
                  <div className={styles.broadScopeFooterBtns}>
                    {BROAD_SCOPE_NAMES.map((scopeName) => (
                      <button
                        key={scopeName}
                        type="button"
                        onClick={() => focusRegion(scopeName)}
                        className={styles.footerScopeBtn}
                      >
                        {scopeName} ({regionSummaries[scopeName].sourceCount})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
