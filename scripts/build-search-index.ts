import fs from "fs/promises";
import path from "path";
import { poemList } from "../content/poems";
import { getLocalizedPath } from "../lib/seo";

export interface PoemSearchEntry {
  id: string;
  title: string;
  chapter: string;
  path: string;
  language: string;
  content: string;
}

const ROUTE_GROUPS: Array<{ dir: string; lang: string }> = [
  { dir: path.join("(site)", "(poems)"), lang: "en" },
  { dir: "(poems-ar)", lang: "ar" },
  { dir: "(poems-bn)", lang: "bn" },
  { dir: "(poems-es)", lang: "es" },
  { dir: "(poems-fr)", lang: "fr" },
  { dir: "(poems-hi)", lang: "hi" },
  { dir: "(poems-id)", lang: "id" },
  { dir: "(poems-ko)", lang: "ko" },
  { dir: "(poems-ur)", lang: "ur" },
  { dir: "(poems-zh)", lang: "zh" },
];

function stripMdxBoilerplate(raw: string): string {
  let text = raw.replace(/\r\n/g, "\n");

  // Strip YAML frontmatter if present
  text = text.replace(/^---[\s\S]*?---\s*\n/, "");

  // Strip import statements (single- or multi-line)
  text = text.replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
  text = text.replace(/^\s*import\s+["'][^"']+["'];?\s*$/gm, "");

  // Strip `export const metadata = { ... };` (handling nested braces)
  let metadataStart = text.search(/^\s*export\s+const\s+metadata\s*=\s*\{/m);
  while (metadataStart !== -1) {
    const braceStart = text.indexOf("{", metadataStart);
    let depth = 0;
    let endIdx = -1;
    for (let i = braceStart; i < text.length; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") {
        depth--;
        if (depth === 0) {
          endIdx = i + 1;
          break;
        }
      }
    }
    if (endIdx === -1) break;
    if (text[endIdx] === ";") endIdx++;
    text = text.slice(0, metadataStart) + text.slice(endIdx);
    metadataStart = text.search(/^\s*export\s+const\s+metadata\s*=\s*\{/m);
  }

  return text;
}

function extractTitle(rawWithoutMetadata: string, rawOriginal: string, fallback: string): string {
  // Prefer the localized H1 heading in the MDX body
  const h1Match = rawWithoutMetadata.match(/^#\s+(.+)$/m);
  if (h1Match?.[1]) {
    return h1Match[1].trim();
  }

  // Fallback to metadata.title
  const metaMatch = rawOriginal.match(/export\s+const\s+metadata\s*=\s*\{[\s\S]*?title:\s*["']([^"']+)["']/);
  if (metaMatch?.[1]) {
    return metaMatch[1].trim();
  }

  return fallback;
}

function mdxToPlainText(bodyWithoutMetadata: string): string {
  let text = bodyWithoutMetadata;

  // Remove the H1 title line so snippets focus on poem body & verses
  text = text.replace(/^#\s+.+$/m, "");

  // Remove horizontal rules
  text = text.replace(/^\s*---+\s*$/gm, " ");

  // Remove HTML / JSX tags (e.g., <br />, <p></p>)
  text = text.replace(/<[^>]+>/g, " ");

  // Remove markdown heading markers (keep heading text like "Supporting Verses")
  text = text.replace(/^#{1,6}\s+/gm, "");

  // Remove markdown list prefixes
  text = text.replace(/^\s*[-*+]\s+/gm, "");

  // Unwrap markdown links [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

  // Remove emphasis markers
  text = text.replace(/[*_`]+/g, "");

  // Normalize whitespace & decode common HTML entities
  text = text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return text;
}

async function buildSearchIndex() {
  const outDir = path.join(process.cwd(), "public", "search");
  await fs.mkdir(outDir, { recursive: true });

  let totalPoems = 0;
  let totalBytes = 0;
  let warnings = 0;

  for (const { dir, lang } of ROUTE_GROUPS) {
    const basePath =
      lang === "en"
        ? path.join(process.cwd(), "app", dir)
        : path.join(process.cwd(), "app", dir, lang);

    const entries: PoemSearchEntry[] = [];

    for (const chapter of poemList) {
      for (const poem of chapter.items) {
        const slug = poem.path.split("/").pop();
        if (!slug) continue;

        const filePath = path.join(basePath, chapter.key, slug, "page.mdx");
        let raw: string;
        try {
          raw = await fs.readFile(filePath, "utf-8");
        } catch {
          console.warn(`Missing poem file: ${filePath}`);
          warnings++;
          continue;
        }

        const stripped = stripMdxBoilerplate(raw);
        const title = extractTitle(stripped, raw, poem.title);
        const content = mdxToPlainText(stripped);

        if (
          content.includes("export const metadata") ||
          content.includes("getPoemAlternates") ||
          content.includes("<br")
        ) {
          console.warn(`Boilerplate may remain in ${lang}/${chapter.key}/${slug}`);
          warnings++;
        }

        entries.push({
          id: `${lang}-${chapter.key}-${slug}`,
          title,
          chapter: chapter.title,
          path: getLocalizedPath(poem.path, lang),
          language: lang,
          content,
        });
      }
    }

    const json = JSON.stringify(entries);
    const outFile = path.join(outDir, `${lang}.json`);
    await fs.writeFile(outFile, json, "utf-8");

    const sizeKb = (Buffer.byteLength(json, "utf-8") / 1024).toFixed(1);
    totalPoems += entries.length;
    totalBytes += Buffer.byteLength(json, "utf-8");
    console.log(`  ${lang}.json: ${entries.length} poems (${sizeKb} KB)`);
  }

  console.log(
    `Built search indexes for ${ROUTE_GROUPS.length} languages (${totalPoems} poems, ${(totalBytes / 1024).toFixed(1)} KB total, ${warnings} warnings).`
  );
}

buildSearchIndex().catch((err) => {
  console.error("Failed to build search index:", err);
  process.exit(1);
});
