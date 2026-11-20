import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import { Sonner } from "@/components/ui/sonner";
import { KeyboardGuard } from "@/components/system/keyboard-guard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://campus360.example.edu"),
  title: {
    default: "Campus360 — Smarter Campuses. Happier Communities.",
    template: "%s | Campus360",
  },
  description:
    "Campus360 connects students, maintenance teams, and campus administrators so reports move from first note to verified fix with every update visible.",
  openGraph: {
    type: "website",
    siteName: "Campus360",
    title: "Campus360 — Smarter Campuses. Happier Communities.",
    description:
      "Report campus issues, track repairs, and manage maintenance work in one shared workspace.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Campus360",
    description: "One shared workspace for campus maintenance.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppProvider>
          <KeyboardGuard />
          {children}
          <Sonner />
        </AppProvider>
      </body>
    </html>
  );
}