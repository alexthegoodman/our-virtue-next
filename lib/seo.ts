import type { Metadata } from "next";
import { poemList } from "@/content/poems";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://our-virtue.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Our Virtue";
export const SITE_DESCRIPTION =
  "Our Virtue is an introduction to God, teaching love, peace, and forgiveness.";

export const SUPPORTED_LOCALES = [
  "en",
  "ar",
  "bn",
  "es",
  "fr",
  "hi",
  "id",
  "ko",
  "ur",
  "zh",
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const RTL_LOCALES: ReadonlySet<string> = new Set(["ar", "ur"]);

const OG_LOCALE_MAP: Record<SupportedLocale, string> = {
  en: "en_US",
  ar: "ar_AR",
  bn: "bn_BD",
  es: "es_ES",
  fr: "fr_FR",
  hi: "hi_IN",
  id: "id_ID",
  ko: "ko_KR",
  ur: "ur_PK",
  zh: "zh_CN",
};

export function getLocalizedPath(poemPath: string, locale: string): string {
  const normalized = poemPath.startsWith("/") ? poemPath : `/${poemPath}`;
  return locale === "en" ? normalized : `/${locale}${normalized}`;
}

export function getAbsoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}

export function getPoemLanguageMap(poemPath: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of SUPPORTED_LOCALES) {
    languages[locale] = getAbsoluteUrl(getLocalizedPath(poemPath, locale));
  }
  languages["x-default"] = getAbsoluteUrl(getLocalizedPath(poemPath, "en"));
  return languages;
}

export function getPoemAlternates(poemPath: string, currentLocale: string) {
  return {
    canonical: getAbsoluteUrl(getLocalizedPath(poemPath, currentLocale)),
    languages: getPoemLanguageMap(poemPath),
  };
}

export function getPoemMetadata({
  title,
  description,
  poemPath,
  locale,
}: {
  title: string;
  description: string;
  poemPath: string;
  locale: SupportedLocale;
}): Metadata {
  const alternates = getPoemAlternates(poemPath, locale);
  const socialTitle = `${title} | ${SITE_NAME}`;
  const ogImageUrl =
    locale === "en"
      ? `/og?path=${encodeURIComponent(poemPath)}`
      : "/logo.png";
  const ogImage =
    locale === "en"
      ? { url: ogImageUrl, width: 1200, height: 630, alt: title }
      : { url: ogImageUrl, alt: title };

  return {
    title,
    description,
    alternates,
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      url: alternates.canonical,
      locale: OG_LOCALE_MAP[locale] ?? "en_US",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [ogImageUrl],
    },
  };
}

export function getAllPoemEntries() {
  return poemList.flatMap((chapter) =>
    chapter.items.map((item) => ({
      chapterKey: chapter.key,
      chapterTitle: chapter.title,
      title: item.title,
      path: item.path,
    }))
  );
}
