import fs from "node:fs";
import path from "node:path";

const APP_DIR = path.join(process.cwd(), "app");

const LOCALE_DIRS: { locale: string; dir: string }[] = [
  { locale: "en", dir: path.join(APP_DIR, "(poems)") },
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
      /^import\s+\{\s*getPoemAlternates\s*\}\s+from\s+"@\/lib\/seo";\r?\n\r?\nexport\s+const\s+metadata\s*=\s*\{[\s\S]*?\};\r?\n\r?\n/m,
      ""
    )
    .trimStart();
}

function extractTitleAndDescription(mdxBody: string, fallbackTitle: string) {
  const lines = mdxBody.split(/\r?\n/);
  let title = fallbackTitle;
  const snippetLines: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("# ")) {
      if (title === fallbackTitle) {
        title = line.slice(2).trim();
      }
      continue;
    }
    if (
      line.startsWith("#") ||
      line.startsWith("<") ||
      line.startsWith("---") ||
      line.startsWith("import ") ||
      line.startsWith("export ")
    ) {
      continue;
    }
    const clean = line
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`[\]]/g, "")
      .trim();
    if (clean) {
      snippetLines.push(clean);
    }
    if (snippetLines.join(" ").length >= 150) break;
  }

  let description = snippetLines.join(" ").trim();
  if (description.length > 155) {
    description = description.slice(0, 152).replace(/\s+\S*$/, "") + "...";
  }
  if (!description) {
    description = `${title} — a poem from Our Virtue: An Introduction to God.`;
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
      fallbackTitle
    );

    const header = [
      `import { getPoemAlternates } from "@/lib/seo";`,
      ``,
      `export const metadata = {`,
      `  title: ${JSON.stringify(title)},`,
      `  description: ${JSON.stringify(description)},`,
      `  alternates: getPoemAlternates(${JSON.stringify(poemPath)}, ${JSON.stringify(locale)}),`,
      `};`,
      ``,
      ``,
    ].join("\n");

    fs.writeFileSync(file, header + body, "utf8");
    updatedCount++;
  }
}

console.log(`Updated metadata in ${updatedCount} poem MDX files.`);
