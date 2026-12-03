import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Guides for THIRUFX charting, paper execution, indicators, and workspace API sync.",
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
