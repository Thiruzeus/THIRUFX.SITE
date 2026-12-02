import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Performance Journal & Trade Audit",
  description:
    "Systematic trade execution auditing, before/after chart screenshot comparison, expectancy metrics, and cloud-synced journal records.",
  openGraph: {
    title: "THIRUFX Performance Journal & Audit",
    description:
      "Before/after trade screenshot comparison, expectancy analytics, and CSV/Cloud sync.",
    images: ["/og-image.png"],
  },
};

export default function JournalRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
