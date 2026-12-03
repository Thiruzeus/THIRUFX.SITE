import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research & Blog",
  description: "Market structure notes, risk management articles, and THIRUFX platform updates.",
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
