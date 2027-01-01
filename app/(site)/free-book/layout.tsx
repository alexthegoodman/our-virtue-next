import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Book",
  description:
    "Request a free copy of Our Virtue: An Introduction to God, a collection of poems teaching love, peace, and forgiveness.",
  alternates: {
    canonical: "/free-book",
  },
};

export default function FreeBookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
