import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

interface SnapshotCountry {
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

interface SnapshotObservation {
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
}

interface SnapshotSource {
  slug: string;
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
}

interface PovertySnapshot {
  exportedAt: string;
  countries: SnapshotCountry[];
  observations: SnapshotObservation[];
  sources: SnapshotSource[];
}

async function getSubmitterId(prisma: PrismaClient): Promise<string> {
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

async function main() {
  if (!process.env.DATABASE_URL) {
    console.log("⏭️  Skipping poverty snapshot seed (DATABASE_URL not set).");
    return;
  }

  const snapshotPath = path.join(
    process.cwd(),
    "prisma",
    "data",
    "poverty-snapshot.json"
  );
  if (!fs.existsSync(snapshotPath)) {
    console.log("⏭️  Skipping poverty snapshot seed (snapshot file missing).");
    return;
  }

  const snapshot = JSON.parse(
    fs.readFileSync(snapshotPath, "utf8")
  ) as PovertySnapshot;
  const prisma = new PrismaClient();

  try {
    console.log(
      `🌱 Seeding poverty snapshot (${snapshot.exportedAt.slice(0, 10)})...`
    );

    // 1. Countries (idempotent upsert)
    for (const c of snapshot.countries) {
      await prisma.countryProfile.upsert({
        where: { iso3: c.iso3 },
        update: {
          slug: c.slug,
          name: c.name,
          continent: c.continent,
          region: c.region,
          isSubSaharan: c.isSubSaharan,
          population: c.population,
          gdpPerCapita: c.gdpPerCapita,
          summary: c.summary,
          dataUpdatedAt: c.dataUpdatedAt ? new Date(c.dataUpdatedAt) : null,
        },
        create: {
          iso3: c.iso3,
          slug: c.slug,
          name: c.name,
          continent: c.continent,
          region: c.region,
          isSubSaharan: c.isSubSaharan,
          population: c.population,
          gdpPerCapita: c.gdpPerCapita,
          summary: c.summary,
          dataUpdatedAt: c.dataUpdatedAt ? new Date(c.dataUpdatedAt) : null,
        },
      });
    }

    // 2. Observations (idempotent upsert in batches for speed)
    const batchSize = 50;
    for (let i = 0; i < snapshot.observations.length; i += batchSize) {
      const batch = snapshot.observations.slice(i, i + batchSize);
      await Promise.all(
        batch.map((o) =>
          prisma.indicatorObservation.upsert({
            where: {
              countryIso3_indicatorKey: {
                countryIso3: o.countryIso3,
                indicatorKey: o.indicatorKey,
              },
            },
            update: {
              label: o.label,
              category: o.category,
              value: o.value,
              unit: o.unit,
              year: o.year,
              isEstimate: o.isEstimate,
              sourceOrg: o.sourceOrg,
              sourceUrl: o.sourceUrl,
              sourceCode: o.sourceCode,
            },
            create: {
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
            },
          })
        )
      );
    }

    // 3. Curated PovertyDataSource datasets (idempotent upsert by slug; never overwrites user-submitted rows)
    const submitterId = await getSubmitterId(prisma);
    let upsertedSources = 0;
    for (const s of snapshot.sources) {
      // Match existing rows that might already have the same title without a slug
      const existingBySlug = await prisma.povertyDataSource.findUnique({
        where: { slug: s.slug },
        select: { id: true },
      });
      if (existingBySlug) {
        await prisma.povertyDataSource.update({
          where: { id: existingBySlug.id },
          data: {
            title: s.title,
            description: s.description,
            sourceUrl: s.sourceUrl,
            sourceOrg: s.sourceOrg,
            dataTable: s.dataTable as any,
            geographicScope: s.geographicScope,
            timeRange: s.timeRange,
            dataType: s.dataType,
            isVerified: s.isVerified,
            isActive: true,
            submissionNotes: s.submissionNotes,
          },
        });
      } else {
        const existingByTitle = await prisma.povertyDataSource.findFirst({
          where: { title: s.title },
          select: { id: true },
        });
        if (existingByTitle) {
          await prisma.povertyDataSource.update({
            where: { id: existingByTitle.id },
            data: { slug: s.slug, isVerified: s.isVerified },
          });
        } else {
          await prisma.povertyDataSource.create({
            data: {
              slug: s.slug,
              title: s.title,
              description: s.description,
              sourceUrl: s.sourceUrl,
              sourceOrg: s.sourceOrg,
              dataTable: s.dataTable as any,
              geographicScope: s.geographicScope,
              timeRange: s.timeRange,
              dataType: s.dataType,
              isVerified: s.isVerified,
              isActive: true,
              submissionNotes: s.submissionNotes,
              submitterId,
            },
          });
        }
      }
      upsertedSources += 1;
    }

    console.log(
      `✅ Poverty snapshot ready: ${snapshot.countries.length} countries, ${snapshot.observations.length} observations, ${upsertedSources} datasets.`
    );
  } catch (err) {
    // Non-fatal during CI/install when DB isn't reachable
    console.warn(
      "⚠️  Poverty snapshot seed skipped due to DB error:",
      (err as Error).message
    );
  } finally {
    await prisma.$disconnect();
  }
}

main();
