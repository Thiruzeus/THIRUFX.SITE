import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about THIRUFX, our engineering principles, and our unified trading workspace.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
