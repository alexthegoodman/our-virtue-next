import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📦 Exporting poverty map production snapshot...");

  const [countries, observations, sources] = await Promise.all([
    prisma.countryProfile.findMany({ orderBy: { iso3: "asc" } }),
    prisma.indicatorObservation.findMany({
      orderBy: [{ countryIso3: "asc" }, { indicatorKey: "asc" }],
    }),
    prisma.povertyDataSource.findMany({
      where: { isActive: true, slug: { not: null } },
      orderBy: { slug: "asc" },
    }),
  ]);

  const snapshot = {
    exportedAt: new Date().toISOString(),
    countries: countries.map((c) => ({
      iso3: c.iso3,
      slug: c.slug,
      name: c.name,
      continent: c.continent,
      region: c.region,
      isSubSaharan: c.isSubSaharan,
      population: c.population,
      gdpPerCapita: c.gdpPerCapita,
      summary: c.summary,
      dataUpdatedAt: c.dataUpdatedAt?.toISOString() ?? null,
    })),
    observations: observations.map((o) => ({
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
    })),
    sources: sources.map((s) => ({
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
    })),
  };

  const outDir = path.join(process.cwd(), "prisma", "data");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "poverty-snapshot.json");
  fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2), "utf8");

  console.log(
    `✅ Wrote ${outPath} (${snapshot.countries.length} countries, ${snapshot.observations.length} observations, ${snapshot.sources.length} datasets)`
  );
}

main()
  .catch((err) => {
    console.error("❌ Failed to export snapshot:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
