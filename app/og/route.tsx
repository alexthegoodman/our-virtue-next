import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";
import type { NextRequest } from "next/server";
import { poemList } from "@/content/poems";
import { categorySummaries } from "@/content/categorySummaries";
import {
  getChapterDetails,
  getPoemCompanion,
  getPoemStats,
} from "@/lib/poemNavigation";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const runtime = "nodejs";

const WIDTH = 1200;
const HEIGHT = 630;

function loadFont(filename: string): ArrayBuffer | null {
  try {
    const filePath = path.join(process.cwd(), "public", "fonts", filename);
    const buf = fs.readFileSync(filePath);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  } catch {
    return null;
  }
}

function loadLogoDataUrl(): string | null {
  try {
    const filePath = path.join(process.cwd(), "public", "logo.png");
    const buf = fs.readFileSync(filePath);
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

const FONT_SERIF_ITALIC = loadFont("CormorantGaramond-500-italic.ttf");
const FONT_SERIF_REGULAR = loadFont("CormorantGaramond-400-normal.ttf");
const FONT_SANS = loadFont("Inter-500-normal.ttf");
const LOGO_DATA_URL = loadLogoDataUrl();

function getFontConfig() {
  const fonts: {
    name: string;
    data: ArrayBuffer;
    weight: 400 | 500 | 600;
    style: "normal" | "italic";
  }[] = [];

  if (FONT_SERIF_ITALIC) {
    fonts.push({
      name: "Cormorant Garamond",
      data: FONT_SERIF_ITALIC,
      weight: 500,
      style: "italic",
    });
  }
  if (FONT_SERIF_REGULAR) {
    fonts.push({
      name: "Cormorant Garamond",
      data: FONT_SERIF_REGULAR,
      weight: 400,
      style: "normal",
    });
  }
  if (FONT_SANS) {
    fonts.push({
      name: "Inter",
      data: FONT_SANS,
      weight: 500,
      style: "normal",
    });
  }

  return fonts;
}

function trimText(value: string, maxLen: number): string {
  if (value.length <= maxLen) return value;
  const cut = value.slice(0, maxLen).lastIndexOf(" ");
  return (cut > 40 ? value.slice(0, cut) : value.slice(0, maxLen)).replace(
    /[,;:\s]+$/,
    ""
  ) + "…";
}

function resolvePoemCard(rawPath: string) {
  const normalized = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const clean = normalized.replace(/\/+$/, "");

  for (const chapter of poemList) {
    const item = chapter.items.find((i) => i.path === clean);
    if (!item) continue;

    const stats = getPoemStats(clean);
    const companion = getPoemCompanion(clean);
    const quote = stats?.openingLine
      ? `“${trimText(stats.openingLine, 110)}”`
      : companion?.summary
      ? trimText(companion.summary, 150)
      : "";

    return {
      eyebrow: `${chapter.title.toUpperCase()} · ${SITE_NAME.toUpperCase()}`,
      title: item.title,
      subtitle: quote,
      meta: stats
        ? `${stats.stanzaCount} ${
            stats.stanzaCount === 1 ? "stanza" : "stanzas"
          } · ${stats.readingMinutes} min read`
        : "Poem from Our Virtue",
      tags: (companion?.themes ?? []).slice(0, 3),
    };
  }

  return null;
}

function resolveChapterCard(rawChapter: string) {
  const key = rawChapter.replace(/^\/+|\/+$/g, "");
  const details = getChapterDetails(key);
  if (!details) return null;

  const summary =
    details.summary ?? categorySummaries.find((c) => c.key === key);

  return {
    eyebrow: `CHAPTER · ${details.chapter.items.length} POEMS`,
    title: details.chapter.title,
    subtitle: summary?.description ? trimText(summary.description, 165) : "",
    meta: `Explore all ${details.chapter.items.length} poems`,
    tags: (summary?.themes ?? []).slice(0, 4),
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const poemPath = searchParams.get("path");
  const chapterKey = searchParams.get("chapter");

  const card =
    (poemPath ? resolvePoemCard(poemPath) : null) ??
    (chapterKey ? resolveChapterCard(chapterKey) : null) ?? {
      eyebrow: "AN INTRODUCTION TO GOD",
      title: SITE_NAME,
      subtitle: SITE_DESCRIPTION,
      meta: "60 poems across 11 chapters in 10 languages",
      tags: ["Love", "Peace", "Forgiveness"],
    };

  const titleSize =
    card.title.length > 26 ? 62 : card.title.length > 18 ? 72 : 84;

  const fonts = getFontConfig();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#faf8f4",
          padding: "46px 56px",
          fontFamily: FONT_SANS ? "Inter" : "sans-serif",
          border: "12px solid #efe8da",
          position: "relative",
        }}
      >
        {/* Top thin gold rule */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 18,
              fontWeight: 500,
              letterSpacing: "0.14em",
              color: "#96742f",
            }}
          >
            {card.eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              width: 96,
              height: 2,
              background: "rgba(150, 116, 47, 0.45)",
            }}
          />
        </div>

        {/* Main Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            gap: 20,
            paddingRight: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: FONT_SERIF_ITALIC ? "Cormorant Garamond" : "serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: titleSize,
              lineHeight: 1.08,
              color: "#2f281f",
            }}
          >
            {card.title}
          </div>

          {card.subtitle && (
            <div
              style={{
                display: "flex",
                fontFamily: FONT_SERIF_REGULAR ? "Cormorant Garamond" : "serif",
                fontWeight: 400,
                fontSize: 32,
                lineHeight: 1.35,
                color: "#5a5043",
                maxWidth: 980,
              }}
            >
              {card.subtitle}
            </div>
          )}

          {card.tags.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                marginTop: 6,
              }}
            >
              {card.tags.map((tag) => (
                <div
                  key={tag}
                  style={{
                    display: "flex",
                    padding: "6px 14px",
                    borderRadius: 999,
                    background: "rgba(150, 116, 47, 0.11)",
                    border: "1px solid rgba(150, 116, 47, 0.3)",
                    color: "#6b521f",
                    fontSize: 17,
                  }}
                >
                  {tag}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 22,
            borderTop: "1px solid rgba(150, 116, 47, 0.25)",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {LOGO_DATA_URL && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={LOGO_DATA_URL}
                alt={SITE_NAME}
                width={40}
                height={40}
                style={{ borderRadius: 6 }}
              />
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 500,
                  color: "#2f281f",
                }}
              >
                Our Virtue
              </span>
              <span style={{ fontSize: 15, color: "#7a7062" }}>
                An Introduction to God
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
            }}
          >
            <span style={{ fontSize: 17, color: "#6b521f" }}>{card.meta}</span>
            <span style={{ fontSize: 15, color: "#8c8070" }}>
              our-virtue.com
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: fonts.length > 0 ? fonts : undefined,
      headers: {
        "Cache-Control":
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    }
  );
}
