import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Poverty Data Repository",
  description:
    "A crowdsourced collection of verified poverty data sources powering the Our Virtue interactive poverty map.",
  alternates: {
    canonical: "/poverty-data",
  },
};

export default function PovertyDataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
