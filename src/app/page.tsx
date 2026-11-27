import type { Metadata } from "next";
import Home from "@/components/landing/home";

export const metadata: Metadata = {
  title: "Campus360 — Smarter Campuses. Happier Communities.",
  description:
    "Discover Campus360: one shared workspace for reporting campus issues, tracking repairs, and keeping campus communities informed.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Campus360",
    url: "/",
    title: "Campus360 — Smarter Campuses. Happier Communities.",
    description:
      "Discover Campus360: one shared workspace for reporting campus issues, tracking repairs, and keeping campus communities informed.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Campus360 — Smarter Campuses. Happier Communities.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Campus360 — Smarter Campuses. Happier Communities.",
    description:
      "Discover Campus360: one shared workspace for reporting campus issues, tracking repairs, and keeping campus communities informed.",
    images: ["/opengraph-image"],
  },
};

export { default } from "@/components/landing/home";
