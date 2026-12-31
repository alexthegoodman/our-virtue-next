import { prisma } from "@/lib/db";
import type { PovertyMapRecord } from "@/lib/povertyMapData";
import type {
  CountryProfileRecord,
  IndicatorObservationRecord,
} from "@/lib/povertyIndicators";

export interface PovertyMapPayload {
  sources: PovertyMapRecord[];
  countries: CountryProfileRecord[];
  observations: IndicatorObservationRecord[];
}

export async function getPovertyMapPayload(): Promise<PovertyMapPayload> {
  try {
    const [rawSources, rawCountries, rawObservations] = await Promise.all([
      prisma.povertyDataSource.findMany({
        where: { isActive: true },
        include: {
          submitter: {
            select: {
              id: true,
              username: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.countryProfile.findMany({
        orderBy: { name: "asc" },
      }),
      prisma.indicatorObservation.findMany({
        orderBy: [{ indicatorKey: "asc" }, { value: "desc" }],
      }),
    ]);

    const sources: PovertyMapRecord[] = rawSources.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      description: s.description,
      sourceUrl: s.sourceUrl,
      sourceOrg: s.sourceOrg,
      dataTable: s.dataTable,
      geographicScope: s.geographicScope,
      timeRange: s.timeRange,
      dataType: s.dataType,
      isVerified: s.isVerified,
      submissionNotes: s.submissionNotes,
      createdAt: s.createdAt.toISOString(),
      submitter: s.submitter
        ? { username: s.submitter.username }
        : null,
    }));

    const countries: CountryProfileRecord[] = rawCountries.map((c) => ({
      id: c.id,
      iso3: c.iso3,
      slug: c.slug,
      name: c.name,
      continent: c.continent,
      region: c.region,
      isSubSaharan: c.isSubSaharan,
      population: c.population,
      gdpPerCapita: c.gdpPerCapita,
      summary: c.summary,
      dataUpdatedAt: c.dataUpdatedAt ? c.dataUpdatedAt.toISOString() : null,
    }));

    const observations: IndicatorObservationRecord[] = rawObservations.map(
      (o) => ({
        id: o.id,
        countryIso3: o.countryIso3,
        indicatorKey: o.indicatorKey,
        label: o.label,
        category: o.category,
        value: o.value,
        unit: o.unit,
        year: o.year,
        isEstimate: o.isEstimate,
        sourceOrg: o.sourceOrg,
        sourceUrl: o.sourceUrl,
        sourceCode: o.sourceCode,
        fetchedAt: o.fetchedAt.toISOString(),
      })
    );

    return { sources, countries, observations };
  } catch (error) {
    console.error("Failed to load poverty map payload on server:", error);
    return { sources: [], countries: [], observations: [] };
  }
}

export async function getInitialRepositoryList(limit = 10) {
  try {
    const [rows, total] = await Promise.all([
      prisma.povertyDataSource.findMany({
        where: { isActive: true },
        take: limit,
        include: {
          submitter: {
            select: {
              id: true,
              username: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.povertyDataSource.count({ where: { isActive: true } }),
    ]);

    return {
      dataSources: rows.map((s) => ({
        id: s.id,
        slug: s.slug ?? undefined,
        title: s.title,
        description: s.description ?? undefined,
        sourceUrl: s.sourceUrl,
        sourceOrg: s.sourceOrg ?? undefined,
        dataTable: s.dataTable as { columns: string[]; data: string[][] } | null,
        geographicScope: s.geographicScope,
        timeRange: s.timeRange ?? undefined,
        dataType: s.dataType,
        isVerified: s.isVerified,
        createdAt: s.createdAt.toISOString(),
        submitter: s.submitter,
      })),
      pagination: {
        page: 1,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Failed to load initial poverty repository list:", error);
    return {
      dataSources: [],
      pagination: { page: 1, limit, total: 0, pages: 0 },
    };
  }
}

export async function getAllDatasetsWithSlugs() {
  try {
    const rows = await prisma.povertyDataSource.findMany({
      where: { isActive: true, slug: { not: null } },
      include: {
        submitter: {
          select: { username: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((s) => ({
      id: s.id,
      slug: s.slug!,
      title: s.title,
      description: s.description,
      sourceUrl: s.sourceUrl,
      sourceOrg: s.sourceOrg,
      dataTable: s.dataTable,
      geographicScope: s.geographicScope,
      timeRange: s.timeRange,
      dataType: s.dataType,
      isVerified: s.isVerified,
      submissionNotes: s.submissionNotes,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
      submitter: s.submitter,
    }));
  } catch (error) {
    console.error("Failed to fetch datasets with slugs:", error);
    return [];
  }
}

export async function getDatasetBySlug(slug: string) {
  try {
    const s = await prisma.povertyDataSource.findFirst({
      where: { slug, isActive: true },
      include: {
        submitter: {
          select: { username: true },
        },
      },
    });
    if (!s || !s.slug) return null;
    return {
      id: s.id,
      slug: s.slug,
      title: s.title,
      description: s.description,
      sourceUrl: s.sourceUrl,
      sourceOrg: s.sourceOrg,
      dataTable: s.dataTable,
      geographicScope: s.geographicScope,
      timeRange: s.timeRange,
      dataType: s.dataType,
      isVerified: s.isVerified,
      submissionNotes: s.submissionNotes,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
      submitter: s.submitter,
    };
  } catch (error) {
    console.error("Failed to fetch dataset by slug:", error);
    return null;
  }
}

export async function getCountryPageData(slug: string) {
  const payload = await getPovertyMapPayload();
  const country = payload.countries.find((c) => c.slug === slug);
  if (!country) return null;

  const observations = payload.observations.filter(
    (o) => o.countryIso3 === country.iso3
  );
  const peers = payload.countries
    .filter((c) => c.region === country.region && c.iso3 !== country.iso3)
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0));

  return {
    country,
    observations,
    peers,
    allCountries: payload.countries,
    allObservations: payload.observations,
    allSources: payload.sources,
  };
}

export async function getPovertySourcesWithSlugs() {
  return getAllDatasetsWithSlugs();
}

