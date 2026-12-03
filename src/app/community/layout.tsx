import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trader Community",
  description: "Explore structured trade ideas and community market notes on THIRUFX.",
};

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
