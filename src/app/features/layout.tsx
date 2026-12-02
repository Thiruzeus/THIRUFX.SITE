import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Platform Capabilities & Features",
  description:
    "Explore THIRUFX charting, drawing tools, indicators, performance journal, risk calculators, and AI assistant capabilities.",
  openGraph: {
    title: "THIRUFX Platform Capabilities",
    description: "Unified institutional charting, journal, risk tools, and cloud sync.",
    images: ["/og-image.png"],
  },
};

export default function FeaturesRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
