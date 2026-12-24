"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Map, {
  Layer,
  MapMouseEvent,
  MapRef,
  NavigationControl,
  ScaleControl,
  Source,
} from "react-map-gl/mapbox";
import type { ExpressionSpecification, FillLayerSpecification, LineLayerSpecification, SymbolLayerSpecification } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import {
  ArrowCounterClockwise,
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
import styles from "./PovertyMap.module.css";

interface PovertyMapProps {
  data: PovertyMapRecord[];
}

interface HoverInfo {
  region: SubRegionName;
  countryName: string;
  x: number;
  y: number;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

const ALL_REGIONS_ORDER: CanonicalRegionName[] = [
  ...SUBREGION_NAMES,
  ...BROAD_SCOPE_NAMES,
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

export default function PovertyMap({ data }: PovertyMapProps) {
  const mapRef = useRef<MapRef | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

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

  // Records matching active filters (category, specific data type, verified)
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

  // Specific indicator types available for the selected category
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
    return Array.from(types).sort((a, b) =>
      getSeverityScore(b) - getSeverityScore(a) || a.localeCompare(b)
    );
  }, [data, selectedCategory]);

  // Canonical summaries by region (both 5 subregions and 2 broad scopes)
  const regionSummaries = useMemo(
    () => summarizeRegions(filteredRecords),
    [filteredRecords]
  );

  // Track any custom/non-Africa scopes so nothing is silently dropped
  const unmappedRecords = useMemo(() => {
    return filteredRecords.filter(
      (record) => normalizeGeographicScope(record.geographicScope) === null
    );
  }, [filteredRecords]);

  // Reset indicator dropdown if switching category invalidates it
  useEffect(() => {
    if (
      selectedDataType &&
      !availableDataTypes.includes(selectedDataType)
    ) {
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

  const focusRegion = useCallback(
    (regionName: CanonicalRegionName) => {
      setSelectedRegion(regionName);
      setHoverInfo(null);
      const meta = REGION_META[regionName];
      mapRef.current?.fitBounds(meta.bounds, {
        padding: getDrawerAwarePadding(),
        maxZoom: meta.kind === "broad" ? 3.1 : 4.2,
        duration: 700,
      });
    },
    []
  );

  const clearSelection = useCallback(() => {
    setSelectedRegion(null);
    fitToAfrica(600);
  }, [fitToAfrica]);

  // Keyboard Escape closes the drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedRegion) {
        clearSelection();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedRegion, clearSelection]);

  const handleMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      // Soften noisy base map layers so regional choropleth fills stand out cleanly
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
          // Ignore style-specific layer misses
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
          map.setPaintProperty("country-label", "text-opacity", 0.32);
        }
      } catch {
        // Ignore
      }
    }

    fitToAfrica(0);
    setMapLoaded(true);
  }, [fitToAfrica]);

  // Build dynamic choropleth fill expression
  const fillLayerStyle = useMemo<FillLayerSpecification>(() => {
    const colorExpression: ExpressionSpecification = [
      "match",
      ["get", "region"],
      ...SUBREGION_NAMES.flatMap((name) => [
        name,
        getChoroplethColor(regionSummaries[name], metric),
      ]),
      "#eae4d8",
    ];

    const isBroadSubSaharan = selectedRegion === "Sub-Saharan Africa";
    const isBroadContinental = selectedRegion === "Continental Africa";
    const hoveredRegion = hoverInfo?.region || "";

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
  }, [regionSummaries, metric, selectedRegion, hoverInfo?.region]);

  const countryBorderLayer = useMemo<LineLayerSpecification>(
    () => ({
      id: "africa-country-borders",
      type: "line",
      source: "africa-regions",
      paint: {
        "line-color": "#faf8f4",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.55, 5, 1.1],
        "line-opacity": 0.65,
      },
    }),
    []
  );

  const regionHighlightLayer = useMemo<LineLayerSpecification>(() => {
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
  }, [selectedRegion, hoverInfo?.region]);

  // Inline label GeoJSON positioned cleanly inside each of the 5 subregions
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
        "text-field": [
          "format",
          ["get", "title"],
          { "font-scale": 1.05, "text-font": ["literal", ["Open Sans Bold", "Arial Unicode MS Bold"]] },
          "\n",
          {},
          ["get", "subtitle"],
          { "font-scale": 0.82, "text-font": ["literal", ["Open Sans Regular", "Arial Unicode MS Regular"]] },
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
    []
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
        if (selectedRegion) {
          clearSelection();
        }
        return;
      }

      const clickedRegion = feature.properties.region as SubRegionName;
      if (selectedRegion === clickedRegion) {
        return;
      }
      focusRegion(clickedRegion);
    },
    [selectedRegion, clearSelection, focusRegion]
  );

  const toggleSourceExpanded = (id: string) => {
    setExpandedSourceIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const activeSummary = selectedRegion ? regionSummaries[selectedRegion] : null;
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

  const stepRegion = (direction: -1 | 1) => {
    const currentIdx = selectedRegion
      ? ALL_REGIONS_ORDER.indexOf(selectedRegion)
      : 0;
    const nextIdx =
      (currentIdx + direction + ALL_REGIONS_ORDER.length) %
      ALL_REGIONS_ORDER.length;
    focusRegion(ALL_REGIONS_ORDER[nextIdx]);
  };

  const legendStops = metric === "severity" ? SEVERITY_STOPS : COVERAGE_STOPS;
  const hoveredSummary = hoverInfo ? regionSummaries[hoverInfo.region] : null;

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
      {/* Clean Filter & Broad-Scope Toolbar (outside overflow:hidden map canvas) */}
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
                  <span className={styles.chipCount}>
                    {categoryCounts[category.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className={styles.broadScopeGroup}
            role="group"
            aria-label="Continental and Sub-Saharan data"
          >
            {BROAD_SCOPE_NAMES.map((scopeName) => {
              const summary = regionSummaries[scopeName];
              const isActive = selectedRegion === scopeName;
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
                  <GlobeHemisphereEast size={15} weight={isActive ? "fill" : "regular"} />
                  <span>{scopeName}</span>
                  <span className={styles.broadScopeCount}>
                    {summary.sourceCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.toolbarSecondary}>
          <div className={styles.controlCluster}>
            <div className={styles.segmented} role="group" aria-label="Shading metric">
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
              <option value="">All indicators ({availableDataTypes.length})</option>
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
              <CheckCircle size={15} weight={verifiedOnly ? "fill" : "regular"} />
              Verified only
            </button>
          </div>

          <div className={styles.quickRegionJump}>
            <span className={styles.jumpLabel}>Jump:</span>
            {SUBREGION_NAMES.map((name) => {
              const isActive = selectedRegion === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => focusRegion(name)}
                  className={`${styles.jumpBtn} ${
                    isActive ? styles.jumpBtnActive : ""
                  }`}
                >
                  {name.replace(" Africa", "")}
                </button>
              );
            })}
            {unmappedRecords.length > 0 && (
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
            <p>Loading Africa regional choropleth...</p>
          </div>
        )}

        <Map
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
        </Map>

        {/* Reset View Button */}
        <button
          type="button"
          onClick={() => {
            setSelectedRegion(null);
            fitToAfrica(600);
          }}
          className={styles.resetViewBtn}
          title="Reset view to Africa"
        >
          <ArrowCounterClockwise size={15} />
          <span>Reset view</span>
        </button>

        {/* Hover Tooltip (desktop pointer) */}
        {hoverInfo && hoveredSummary && (() => {
          const stageWidth = stageRef.current?.clientWidth || 800;
          const stageHeight = stageRef.current?.clientHeight || 600;
          const maxLeft = Math.max(12, stageWidth - (selectedRegion ? 700 : 276));
          const left =
            hoverInfo.x + 16 > maxLeft
              ? Math.max(12, hoverInfo.x - 252)
              : hoverInfo.x + 16;
          const top = Math.min(
            Math.max(hoverInfo.y - 12, 12),
            Math.max(12, stageHeight - 130)
          );
          return (
            <div
              className={styles.tooltip}
              style={{ left, top }}
            >
            <div className={styles.tooltipHeader}>
              <span className={styles.tooltipRegion}>{hoverInfo.region}</span>
              {hoveredSummary.sourceCount > 0 && (
                <span className={styles.tooltipTier}>
                  {metric === "severity"
                    ? `${getSeverityLabel(hoveredSummary.maxSeverity)}`
                    : `${hoveredSummary.sourceCount} ${
                        hoveredSummary.sourceCount === 1 ? "source" : "sources"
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
                {getCategoryMeta(hoveredSummary.topCategory).label} · Click to
                inspect
              </div>
            )}
          </div>
          );
        })()}

        {/* Compact Floating Legend */}
        <div className={styles.legendCard}>
          <div className={styles.legendTitle}>
            {metric === "severity"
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
            </div>

            {activeSummary.sources.length > 1 && (
              <div className={styles.drawerSearchWrap}>
                <MagnifyingGlass size={15} className={styles.drawerSearchIcon} />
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

                      <h3 className={styles.sourceTitle}>{source.title}</h3>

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
