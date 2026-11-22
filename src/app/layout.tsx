import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import { Sonner } from "@/components/ui/sonner";
import { KeyboardGuard } from "@/components/system/keyboard-guard";
import { getSiteUrl } from "@/lib/site";
import {
  SUPABASE_AUTH_STORAGE_KEY,
  THEME_STORAGE_PREFIX,
} from "@/lib/theme-storage";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

const themeInitScript = `try{var raw=localStorage.getItem('${SUPABASE_AUTH_STORAGE_KEY}');var session=raw?JSON.parse(raw):null;var id=session&&session.user&&session.user.id;var theme=id?localStorage.getItem('${THEME_STORAGE_PREFIX}'+id):null;if(theme==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}`;

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "Campus360",
  title: {
    default: "Campus360 — Smarter Campuses. Happier Communities.",
    template: "%s | Campus360",
  },
  description:
    "Campus360 connects students, maintenance teams, and campus administrators so reports move from first note to verified fix with every update visible.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Campus360",
    url: "/",
    title: "Campus360 — Smarter Campuses. Happier Communities.",
    description:
      "Report campus issues, track repairs, and manage maintenance work in one shared workspace.",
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
    title: "Campus360",
    description: "One shared workspace for campus maintenance.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script id="campus360-theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <AppProvider>
          <KeyboardGuard />
          {children}
          <Sonner />
        </AppProvider>
      </body>
    </html>
  );
}
