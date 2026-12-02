import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Membership Plans & Tiers",
  description:
    "Compare Free Starter, Pro Elite Trader, and Institutional Desk membership tiers on THIRUFX.",
  openGraph: {
    title: "THIRUFX Membership Plans",
    description: "Transparent membership tiers for systematic traders.",
    images: ["/og-image.png"],
  },
};

export default function PricingRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
