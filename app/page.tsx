import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — An Introduction to God`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${SITE_NAME} — An Introduction to God`,
    description: SITE_DESCRIPTION,
    url: "/",
  },
};

export default function HomePage() {
  return <HomeClient />;
}
