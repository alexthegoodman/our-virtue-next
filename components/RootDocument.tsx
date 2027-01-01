import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { ClientProviders } from "@/app/providers";
import PrimaryLayout from "@/components/PrimaryLayout";
import JsonLd from "@/components/JsonLd";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  SUPPORTED_LOCALES,
} from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next";
import MetaPixel from "@/components/MetaPixel";

const inter = Inter({ subsets: ["latin"] });

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — An Introduction to God`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — An Introduction to God`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [
      {
        url: "/logo.png",
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — An Introduction to God`,
    description: SITE_DESCRIPTION,
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      founder: {
        "@type": "Person",
        name: "Alex Woodman",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: [...SUPPORTED_LOCALES],
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "Book",
      "@id": `${SITE_URL}/#book`,
      name: "Our Virtue: An Introduction to God",
      author: {
        "@type": "Person",
        name: "Alex Woodman",
      },
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      inLanguage: [...SUPPORTED_LOCALES],
      url: SITE_URL,
      description: SITE_DESCRIPTION,
    },
  ],
};

export default function RootDocument({
  children,
  lang,
  dir,
}: Readonly<{
  children: React.ReactNode;
  lang: string;
  dir?: "ltr" | "rtl";
}>) {
  return (
    <html lang={lang} {...(dir ? { dir } : {})}>
      <body className={inter.className}>
        <JsonLd data={siteJsonLd} />
        <ClientProviders>
          <PrimaryLayout>{children}</PrimaryLayout>
        </ClientProviders>
        <Analytics />
        <MetaPixel />
      </body>
    </html>
  );
}
