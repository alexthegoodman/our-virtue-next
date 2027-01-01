import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive Poverty Map — Africa & Global Indicators",
  description:
    "Explore verified poverty ($3.00/day, 2021 PPP), multidimensional poverty, child & maternal mortality, clean water, food security, and economic indicators by region and country.",
  alternates: {
    canonical: "/poverty-data/map",
  },
  openGraph: {
    title: "Interactive Poverty Map — Africa & Global Indicators | Our Virtue",
    description:
      "Toggle between regional summaries and country-level World Bank PIP, WDI, WHO, and JMP indicators with verified sources and CSV downloads.",
    url: "/poverty-data/map",
    images: [
      {
        url: "/geo/map2.png",
        alt: "Our Virtue interactive poverty map showing Africa choropleth shading and regional data panel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interactive Poverty Map | Our Virtue",
    description:
      "Explore verified poverty, health, WASH, food security, and enterprise indicators across Africa's regions and countries.",
    images: ["/geo/map2.png"],
  },
};

export default function PovertyMapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
