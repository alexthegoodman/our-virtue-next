export interface PoemSearchEntry {
  id: string;
  title: string;
  chapter: string;
  path: string;
  language: string;
  content: string;
}

export interface PoemSearchMatch {
  entry: PoemSearchEntry;
  score: number;
  snippet: string;
}

export interface HighlightSegment {
  text: string;
  matched: boolean;
}

// Strip Latin combining accents and Arabic/Urdu harakat (vowel marks) so
// e.g. "corazon" matches "corazón" and unvocalized Arabic matches vocalized text.
const STRIP_COMBINING_RE = /[\u0300-\u036f\u064b-\u065f\u0670]/;
const NON_SPACE_SCRIPTS = new Set(["zh"]);

const indexCache = new Map<string, PoemSearchEntry[]>();
const inFlightCache = new Map<string, Promise<PoemSearchEntry[]>>();

export function normalizeWithMap(input: string): { normalized: string; map: number[] } {
  let normalized = "";
  const map: number[] = [];

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const decomposed = ch.normalize("NFD");
    for (let j = 0; j < decomposed.length; j++) {
      const unit = decomposed[j];
      if (STRIP_COMBINING_RE.test(unit)) continue;
      const lower = unit.toLowerCase();
      for (let k = 0; k < lower.length; k++) {
        normalized += lower[k];
        map.push(i);
      }
    }
  }

  return { normalized, map };
}

export function normalizeText(input: string): string {
  return normalizeWithMap(input).normalized;
}

function getQueryTerms(query: string): { phrase: string; terms: string[] } {
  const cleaned = query.trim().replace(/\s+/g, " ");
  if (!cleaned) return { phrase: "", terms: [] };

  const phrase = normalizeText(cleaned);
  const rawTerms = phrase.split(" ").filter(Boolean);
  const terms = Array.from(new Set(rawTerms));
  return { phrase, terms };
}

export async function loadPoemIndex(language: string): Promise<PoemSearchEntry[]> {
  const cached = indexCache.get(language);
  if (cached) return cached;

  const existing = inFlightCache.get(language);
  if (existing) return existing;

  const promise = fetch(`/search/${encodeURIComponent(language)}.json`)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load search index for "${language}" (${res.status})`);
      }
      const data = (await res.json()) as PoemSearchEntry[];
      indexCache.set(language, data);
      return data;
    })
    .finally(() => {
      inFlightCache.delete(language);
    });

  inFlightCache.set(language, promise);
  return promise;
}

function buildSnippet(
  entry: PoemSearchEntry,
  phrase: string,
  terms: string[],
  maxLength = 140
): string {
  const content = entry.content;
  if (!content) return "";
  if (content.length <= maxLength) return content;

  const { normalized, map } = normalizeWithMap(content);

  let matchNormIdx = -1;
  if (phrase) {
    matchNormIdx = normalized.indexOf(phrase);
  }
  if (matchNormIdx === -1) {
    for (const term of terms) {
      const idx = normalized.indexOf(term);
      if (idx !== -1 && (matchNormIdx === -1 || idx < matchNormIdx)) {
        matchNormIdx = idx;
      }
    }
  }

  if (matchNormIdx === -1) {
    // Match was in title or chapter — show clean opening lines
    let end = maxLength;
    if (!NON_SPACE_SCRIPTS.has(entry.language)) {
      const lastSpace = content.lastIndexOf(" ", maxLength);
      if (lastSpace > maxLength * 0.6) end = lastSpace;
    }
    return content.slice(0, end).trim() + "…";
  }

  const origIdx = map[matchNormIdx] ?? 0;
  const lead = Math.floor(maxLength * 0.35);
  let start = Math.max(0, origIdx - lead);
  let end = Math.min(content.length, start + maxLength);

  if (end === content.length) {
    start = Math.max(0, end - maxLength);
  }

  if (!NON_SPACE_SCRIPTS.has(entry.language)) {
    if (start > 0) {
      const nextSpace = content.indexOf(" ", start);
      if (nextSpace !== -1 && nextSpace < origIdx) {
        start = nextSpace + 1;
      }
    }
    if (end < content.length) {
      const prevSpace = content.lastIndexOf(" ", end);
      if (prevSpace > origIdx + 10) {
        end = prevSpace;
      }
    }
  }

  const prefix = start > 0 ? "…" : "";
  const suffix = end < content.length ? "…" : "";
  return `${prefix}${content.slice(start, end).trim()}${suffix}`;
}

export function searchPoemEntries(
  entries: PoemSearchEntry[],
  query: string,
  limit = 20
): PoemSearchMatch[] {
  const { phrase, terms } = getQueryTerms(query);
  if (!phrase || terms.length === 0) return [];

  const matches: PoemSearchMatch[] = [];

  for (const entry of entries) {
    const titleNorm = normalizeText(entry.title);
    const chapterNorm = normalizeText(entry.chapter);
    const contentNorm = normalizeText(entry.content);
    const combinedNorm = `${titleNorm} ${chapterNorm} ${contentNorm}`;

    // Require every term to appear somewhere in the poem
    let allFound = true;
    for (const term of terms) {
      if (!combinedNorm.includes(term)) {
        allFound = false;
        break;
      }
    }
    if (!allFound) continue;

    let score = 0;

    // Exact & phrase bonuses
    if (titleNorm === phrase) score += 200;
    else if (titleNorm.startsWith(phrase)) score += 160;
    else if (titleNorm.includes(phrase)) score += 120;

    if (chapterNorm.includes(phrase)) score += 45;
    if (contentNorm.includes(phrase)) score += 30;

    // Per-term scoring
    for (const term of terms) {
      if (titleNorm.includes(term)) score += 25;
      if (chapterNorm.includes(term)) score += 10;
      if (contentNorm.includes(term)) {
        score += 5;
        // Small boost for repeated occurrences (capped)
        let count = 0;
        let pos = contentNorm.indexOf(term);
        while (pos !== -1 && count < 4) {
          count++;
          pos = contentNorm.indexOf(term, pos + term.length);
        }
        score += count;
      }
    }

    matches.push({
      entry,
      score,
      snippet: buildSnippet(entry, phrase, terms),
    });
  }

  matches.sort((a, b) => b.score - a.score);
  return matches.slice(0, limit);
}

export function getHighlightSegments(text: string, query: string): HighlightSegment[] {
  const { phrase, terms } = getQueryTerms(query);
  if (!text || !phrase || terms.length === 0) {
    return [{ text, matched: false }];
  }

  const { normalized, map } = normalizeWithMap(text);
  const ranges: Array<[number, number]> = [];

  const needles = phrase.includes(" ") ? [phrase, ...terms] : [phrase];
  const isWordChar = (ch: string | undefined) =>
    Boolean(ch && /^[a-z0-9]$/.test(ch));

  for (const needle of needles) {
    if (!needle) continue;
    const requireWordBoundary =
      needle.length <= 2 && /^[a-z]+$/.test(needle);
    let from = 0;
    while (from < normalized.length) {
      const idx = normalized.indexOf(needle, from);
      if (idx === -1) break;
      if (
        requireWordBoundary &&
        (isWordChar(normalized[idx - 1]) ||
          isWordChar(normalized[idx + needle.length]))
      ) {
        from = idx + 1;
        continue;
      }
      const origStart = map[idx];
      const lastNormIdx = idx + needle.length - 1;
      const origLast = map[lastNormIdx];
      // Include any trailing combining marks attached to the last matched char
      let origEnd = origLast + 1;
      while (origEnd < text.length && STRIP_COMBINING_RE.test(text[origEnd].normalize("NFD"))) {
        origEnd++;
      }
      ranges.push([origStart, origEnd]);
      from = idx + needle.length;
    }
  }

  if (ranges.length === 0) {
    return [{ text, matched: false }];
  }

  // Merge overlapping/adjacent ranges
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: Array<[number, number]> = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = ranges[i];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), matched: false });
    }
    segments.push({ text: text.slice(start, end), matched: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), matched: false });
  }

  return segments;
}
