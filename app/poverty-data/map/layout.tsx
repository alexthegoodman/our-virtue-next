import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive Poverty Map",
  description:
    "Explore crowdsourced global poverty data sources on the Our Virtue interactive map.",
  alternates: {
    canonical: "/poverty-data/map",
  },
};

export default function PovertyMapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
