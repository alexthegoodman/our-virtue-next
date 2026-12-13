import type { MDXComponents } from "mdx/types";
import MdxWrapper from "@/components/MdxWrapper";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    wrapper: ({ children }) => <MdxWrapper>{children}</MdxWrapper>,
  };
}
