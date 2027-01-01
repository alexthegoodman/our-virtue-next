import RootDocument, { rootMetadata } from "@/components/RootDocument";

export const metadata = rootMetadata;

export default function LocaleRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <RootDocument lang="ar" dir="rtl">
      {children}
    </RootDocument>
  );
}
