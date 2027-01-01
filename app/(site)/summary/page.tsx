import type { Metadata } from "next";
import CategoryLayout from "@/components/CategoryLayout";
import PoemsSummary from "@/components/PoemsSummary";

export const metadata: Metadata = {
  title: "Summary of Poems",
  description:
    "An overview of every chapter and poem in Our Virtue: Salvation, Being Together, The Straight Path, Authority, Suffering, and more.",
  alternates: {
    canonical: "/summary",
  },
};

export default function SummaryPage() {
  return (
    <>
      <CategoryLayout>
        <PoemsSummary />
      </CategoryLayout>
    </>
  );
}
