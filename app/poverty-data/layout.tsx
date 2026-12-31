import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Poverty Data Repository — Verified Sources & Indicators",
  description:
    "A curated and crowdsourced repository of verified poverty, health, clean water, agriculture, and enterprise datasets powering the Our Virtue interactive poverty map.",
  alternates: {
    canonical: "/poverty-data",
  },
  openGraph: {
    title: "Poverty Data Repository | Our Virtue",
    description:
      "Browse verified datasets from World Bank PIP, WDI, WHO, AfDB, IFC, and IMF alongside community-submitted sources with full citations and CSV exports.",
    url: "/poverty-data",
    images: [
      {
        url: "/geo/map2.png",
        alt: "Our Virtue Poverty Data Repository and Interactive Map",
      },
    ],
  },
};

export default function PovertyDataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
