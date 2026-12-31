import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { slugifyText } from "../../lib/povertyIndicators";

const prisma = new PrismaClient();

interface GeoFeature {
  properties: {
    iso3: string;
    code?: string;
    name: string;
    region: string;
    isSubSaharan?: boolean;
  };
}

interface GeoCollection {
  features: GeoFeature[];
}

async function main() {
  console.log("🌍 Seeding African CountryProfile records from GeoJSON...");

  const geoPath = path.join(process.cwd(), "public", "geo", "africa-regions.geojson");
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8")) as GeoCollection;

  let upsertedCountries = 0;
  for (const feature of geo.features) {
    const { iso3, name, region, isSubSaharan } = feature.properties;
    if (!iso3 || !name || !region) continue;

    const slug = slugifyText(name);
    await prisma.countryProfile.upsert({
      where: { iso3 },
      update: {
        name,
        slug,
        continent: "Africa",
        region,
        isSubSaharan: Boolean(isSubSaharan),
      },
      create: {
        iso3,
        slug,
        name,
        continent: "Africa",
        region,
        isSubSaharan: Boolean(isSubSaharan),
      },
    });
    upsertedCountries += 1;
  }

  console.log(`✅ Upserted ${upsertedCountries} CountryProfile records.`);

  // Backfill unique slugs for existing PovertyDataSource records
  const sources = await prisma.povertyDataSource.findMany({
    select: { id: true, title: true, slug: true },
    orderBy: { createdAt: "asc" },
  });

  const usedSlugs = new Set(
    sources.map((s) => s.slug).filter((s): s is string => Boolean(s))
  );

  let backfilled = 0;
  for (const source of sources) {
    if (source.slug) continue;
    const base = slugifyText(source.title) || `dataset-${source.id.slice(0, 8)}`;
    let candidate = base;
    let suffix = 2;
    while (usedSlugs.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(candidate);
    await prisma.povertyDataSource.update({
      where: { id: source.id },
      data: { slug: candidate },
    });
    backfilled += 1;
  }

  console.log(`✅ Backfilled ${backfilled} PovertyDataSource slugs.`);
}

main()
  .catch((err) => {
    console.error("❌ Failed ingest-africa-countries:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
