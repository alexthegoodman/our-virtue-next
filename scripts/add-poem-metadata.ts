import fs from "node:fs";
import path from "node:path";

const APP_DIR = path.join(process.cwd(), "app");

const LOCALE_DIRS: { locale: string; dir: string }[] = [
  { locale: "en", dir: path.join(APP_DIR, "(site)", "(poems)") },
  { locale: "ar", dir: path.join(APP_DIR, "(poems-ar)", "ar") },
  { locale: "bn", dir: path.join(APP_DIR, "(poems-bn)", "bn") },
  { locale: "es", dir: path.join(APP_DIR, "(poems-es)", "es") },
  { locale: "fr", dir: path.join(APP_DIR, "(poems-fr)", "fr") },
  { locale: "hi", dir: path.join(APP_DIR, "(poems-hi)", "hi") },
  { locale: "id", dir: path.join(APP_DIR, "(poems-id)", "id") },
  { locale: "ko", dir: path.join(APP_DIR, "(poems-ko)", "ko") },
  { locale: "ur", dir: path.join(APP_DIR, "(poems-ur)", "ur") },
  { locale: "zh", dir: path.join(APP_DIR, "(poems-zh)", "zh") },
];

function walkMdx(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMdx(full));
    } else if (entry.isFile() && entry.name === "page.mdx") {
      results.push(full);
    }
  }
  return results;
}

function stripExistingMetadata(content: string): string {
  return content
    .replace(
      /^import\s+\{\s*(?:getPoemAlternates|getPoemMetadata)\s*\}\s+from\s+"@\/lib\/seo";\r?\n\r?\nexport\s+const\s+metadata\s*=\s*(?:getPoemMetadata\(\{[\s\S]*?\}\)|\{[\s\S]*?\});\r?\n\r?\n/m,
      ""
    )
    .trimStart();
}

function cleanLine(raw: string): string {
  return raw
    .replace(/^(?:>\s*)+/, "")
    .replace(/^[-*+]\s+/, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTitleAndDescription(
  mdxBody: string,
  fallbackTitle: string,
  locale: string
) {
  const lines = mdxBody.split(/\r?\n/);
  let title = fallbackTitle;
  const snippetLines: string[] = [];
  let inSupportingVerses = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("# ")) {
      if (title === fallbackTitle) {
        title = line.slice(2).trim();
      }
      continue;
    }
    if (/^#{2,6}\s+/.test(line)) {
      if (/supporting\s+verses/i.test(line)) {
        inSupportingVerses = true;
      }
      continue;
    }
    if (inSupportingVerses) continue;
    if (
      line.startsWith("<") ||
      line.startsWith("---") ||
      line.startsWith("import ") ||
      line.startsWith("export ")
    ) {
      continue;
    }

    const clean = cleanLine(line);
    if (clean) {
      snippetLines.push(clean);
    }
  }

  const MAX_LEN = 158;
  const MIN_LEN = 75;
  const SEPARATOR = " / ";

  const selected: string[] = [];
  for (const line of snippetLines) {
    const candidate =
      selected.length === 0 ? line : `${selected.join(SEPARATOR)}${SEPARATOR}${line}`;
    if (candidate.length <= MAX_LEN) {
      selected.push(line);
    } else {
      if (selected.length === 0) {
        // Fallback only if the very first line alone exceeds MAX_LEN
        const boundary = line.slice(0, MAX_LEN).lastIndexOf(" ");
        selected.push(
          boundary > 40 ? line.slice(0, boundary).replace(/[,;:\s]+$/, "") : line.slice(0, MAX_LEN)
        );
      }
      break;
    }
  }

  let description = selected.join(SEPARATOR).trim();

  if (!description) {
    description =
      locale === "en"
        ? `${title} — a poem from Our Virtue: An Introduction to God.`
        : `${title} — Our Virtue`;
  } else if (description.length < MIN_LEN) {
    const suffix = locale === "en" ? " — a poem from Our Virtue." : " — Our Virtue";
    if (description.length + suffix.length <= MAX_LEN) {
      description = `${description}${suffix}`;
    }
  }

  return { title, description };
}

let updatedCount = 0;

for (const { locale, dir } of LOCALE_DIRS) {
  const files = walkMdx(dir);
  for (const file of files) {
    const relDir = path.relative(dir, path.dirname(file)).replace(/\\/g, "/");
    const poemPath = `/${relDir}`;
    const raw = fs.readFileSync(file, "utf8");
    const body = stripExistingMetadata(raw);
    const fallbackTitle = relDir
      .split("/")
      .pop()!
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const { title, description } = extractTitleAndDescription(
      body,
      fallbackTitle,
      locale
    );

    const header = [
      `import { getPoemMetadata } from "@/lib/seo";`,
      ``,
      `export const metadata = getPoemMetadata({`,
      `  title: ${JSON.stringify(title)},`,
      `  description: ${JSON.stringify(description)},`,
      `  poemPath: ${JSON.stringify(poemPath)},`,
      `  locale: ${JSON.stringify(locale)},`,
      `});`,
      ``,
      ``,
    ].join("\n");

    fs.writeFileSync(file, header + body, "utf8");
    updatedCount++;
  }
}

console.log(`Updated metadata in ${updatedCount} poem MDX files.`);
