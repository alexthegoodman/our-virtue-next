-- AlterTable
ALTER TABLE "public"."poverty_data_sources" ADD COLUMN "slug" TEXT;

-- CreateTable
CREATE TABLE "public"."country_profiles" (
    "id" TEXT NOT NULL,
    "iso3" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "continent" TEXT NOT NULL DEFAULT 'Africa',
    "region" TEXT NOT NULL,
    "isSubSaharan" BOOLEAN NOT NULL DEFAULT false,
    "population" DOUBLE PRECISION,
    "gdpPerCapita" DOUBLE PRECISION,
    "summary" TEXT,
    "dataUpdatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "country_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."indicator_observations" (
    "id" TEXT NOT NULL,
    "countryIso3" TEXT NOT NULL,
    "indicatorKey" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "isEstimate" BOOLEAN NOT NULL DEFAULT false,
    "sourceOrg" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "sourceCode" TEXT,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "indicator_observations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "poverty_data_sources_slug_key" ON "public"."poverty_data_sources"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "country_profiles_iso3_key" ON "public"."country_profiles"("iso3");

-- CreateIndex
CREATE UNIQUE INDEX "country_profiles_slug_key" ON "public"."country_profiles"("slug");

-- CreateIndex
CREATE INDEX "country_profiles_continent_region_idx" ON "public"."country_profiles"("continent", "region");

-- CreateIndex
CREATE UNIQUE INDEX "indicator_observations_countryIso3_indicatorKey_key" ON "public"."indicator_observations"("countryIso3", "indicatorKey");

-- CreateIndex
CREATE INDEX "indicator_observations_indicatorKey_value_idx" ON "public"."indicator_observations"("indicatorKey", "value");

-- CreateIndex
CREATE INDEX "indicator_observations_category_idx" ON "public"."indicator_observations"("category");

-- AddForeignKey
ALTER TABLE "public"."indicator_observations" ADD CONSTRAINT "indicator_observations_countryIso3_fkey" FOREIGN KEY ("countryIso3") REFERENCES "public"."country_profiles"("iso3") ON DELETE CASCADE ON UPDATE CASCADE;
