"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import PoemLayout from "./PoemLayout";
import BlogPostLayout from "./BlogPostLayout";

export default function MdxWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/blog")) {
    return <BlogPostLayout>{children}</BlogPostLayout>;
  }

  return <PoemLayout>{children}</PoemLayout>;
}
