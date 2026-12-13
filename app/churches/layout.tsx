import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Churches & Small Groups",
  description:
    "Join a local or online Our Virtue small group living out Jesus' teachings together.",
  alternates: {
    canonical: "/churches",
  },
};

export default function ChurchesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
