import stanzasData from "@/content/stanzas.json";
import { poemList } from "@/content/poems";
import { categorySummaries, type CategorySummary } from "@/content/categorySummaries";
import { poemCompanion, type PoemCompanionEntry } from "@/content/poemCompanion";
import { blogPosts, type BlogPostMeta } from "@/content/blogPosts";
import { sermons, type SermonMeta } from "@/content/sermons";

interface StanzasJson {
  [categoryKey: string]: {
    [poemKey: string]: {
      title: string;
      stanzas: { slug: string; text: string }[];
    };
  };
}

const stanzas = stanzasData as StanzasJson;

export interface FlatPoemEntry {
  chapterKey: string;
  chapterTitle: string;
  title: string;
  path: string;
}

export interface PoemStats {
  stanzaCount: number;
  wordCount: number;
  readingMinutes: number;
  openingLine: string;
  hasInlineSupportingVerses: boolean;
  inlineVerseRefs: string[];
}

const ALL_POEMS: FlatPoemEntry[] = poemList.flatMap((chapter) =>
  chapter.items.map((item) => ({
    chapterKey: chapter.key,
    chapterTitle: chapter.title,
    title: item.title,
    path: item.path,
  }))
);

function extractVerseRefsFromText(text: string): string[] {
  const matches = text.match(
    /\b([1-3]?\s?[A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\s+(\d+:\d+(?:-\d+)?)/g
  );
  return matches ? matches.map((m) => m.trim()) : [];
}

const STATS_BY_PATH = new Map<string, PoemStats>();

for (const entry of ALL_POEMS) {
  const [, categoryKey, poemKey] = entry.path.split("/");
  const data = stanzas[categoryKey]?.[poemKey];
  if (!data) continue;

  const poemStanzas = data.stanzas.filter(
    (s) => !s.text.includes("Supporting Verses")
  );
  const supportingStanzas = data.stanzas.filter((s) =>
    s.text.includes("Supporting Verses")
  );
  const bodyText = poemStanzas.map((s) => s.text).join(" ");
  const wordCount = bodyText.split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(wordCount / 160));

  const firstRawLine = (poemStanzas[0]?.text || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^(?:>\s*)+/, "").replace(/[*_`]/g, "").trim())
    .find(Boolean);

  const inlineVerseRefs = Array.from(
    new Set(supportingStanzas.flatMap((s) => extractVerseRefsFromText(s.text)))
  );

  STATS_BY_PATH.set(entry.path, {
    stanzaCount: poemStanzas.length,
    wordCount,
    readingMinutes,
    openingLine: firstRawLine || "",
    hasInlineSupportingVerses: supportingStanzas.length > 0,
    inlineVerseRefs,
  });
}

export function getPoemStats(poemPath: string): PoemStats | undefined {
  return STATS_BY_PATH.get(poemPath);
}

export function getPoemCompanion(
  poemPath: string
): PoemCompanionEntry | undefined {
  return poemCompanion[poemPath];
}

export function getAllVerseRefsForPoem(poemPath: string): string[] {
  const inlineRefs = STATS_BY_PATH.get(poemPath)?.inlineVerseRefs ?? [];
  const companionRefs = (poemCompanion[poemPath]?.supportingVerses ?? []).map(
    (v) => v.reference
  );
  return Array.from(new Set([...inlineRefs, ...companionRefs]));
}

export function getBlogPostsForPoem(poemPath: string): BlogPostMeta[] {
  return blogPosts.filter((post) =>
    post.referencedPoems.some((p) => p.path === poemPath)
  );
}

export function getSermonsForPoem(poemPath: string): SermonMeta[] {
  return sermons.filter((sermon) =>
    sermon.referencedPoems.some((p) => p.path === poemPath)
  );
}

export function getBlogPostsForChapter(chapterKey: string): BlogPostMeta[] {
  const prefix = `/${chapterKey}/`;
  return blogPosts.filter((post) =>
    post.referencedPoems.some((p) => p.path.startsWith(prefix))
  );
}

export function getSermonsForChapter(chapterKey: string): SermonMeta[] {
  const prefix = `/${chapterKey}/`;
  return sermons.filter((sermon) =>
    sermon.referencedPoems.some((p) => p.path.startsWith(prefix))
  );
}

export function getRelatedPoems(poemPath: string, limit = 3): FlatPoemEntry[] {
  const currentMeta = poemCompanion[poemPath];
  const currentThemes = new Set(
    (currentMeta?.themes ?? []).map((t) => t.toLowerCase())
  );
  const currentVerses = new Set(
    getAllVerseRefsForPoem(poemPath).map((v) => v.toLowerCase())
  );
  const currentChapter = poemPath.split("/")[1];

  const scored = ALL_POEMS.filter((p) => p.path !== poemPath).map((candidate) => {
    const meta = poemCompanion[candidate.path];
    let score = 0;

    for (const theme of meta?.themes ?? []) {
      if (currentThemes.has(theme.toLowerCase())) score += 3;
    }

    for (const verse of getAllVerseRefsForPoem(candidate.path)) {
      if (currentVerses.has(verse.toLowerCase())) score += 4;
    }

    if (candidate.chapterKey === currentChapter) score += 1;

    return { candidate, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.candidate);
}

export function getPoemNavigation(poemPath: string) {
  const flatIndex = ALL_POEMS.findIndex((p) => p.path === poemPath);
  if (flatIndex === -1) return null;

  const current = ALL_POEMS[flatIndex];
  const chapterIndex = poemList.findIndex((c) => c.key === current.chapterKey);
  const chapter = poemList[chapterIndex];
  const poemIndex = chapter.items.findIndex((i) => i.path === poemPath);

  return {
    current,
    chapter,
    chapterIndex,
    poemIndex,
    totalInChapter: chapter.items.length,
    prev: flatIndex > 0 ? ALL_POEMS[flatIndex - 1] : null,
    next: flatIndex < ALL_POEMS.length - 1 ? ALL_POEMS[flatIndex + 1] : null,
    related: getRelatedPoems(poemPath, 3),
  };
}

export function getChapterDetails(chapterKey: string): {
  chapter: (typeof poemList)[number];
  summary: CategorySummary | undefined;
  prevChapter: (typeof poemList)[number] | null;
  nextChapter: (typeof poemList)[number] | null;
} | null {
  const idx = poemList.findIndex((c) => c.key === chapterKey);
  if (idx === -1) return null;

  const chapter = poemList[idx];
  const summary = categorySummaries.find((s) => s.key === chapterKey);

  return {
    chapter,
    summary,
    prevChapter: idx > 0 ? poemList[idx - 1] : null,
    nextChapter: idx < poemList.length - 1 ? poemList[idx + 1] : null,
  };
}
