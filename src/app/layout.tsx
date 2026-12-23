import type { Metadata } from "next";
import { Inter } from "next/font/google";
import {
  FALLBACK_SITE_SUBTITLE,
  FALLBACK_SITE_TITLE,
  getSiteUrl,
} from "@/lib/site";
import { getCachedPublicProfile } from "@/server/cache/public-portfolio";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCachedPublicProfile();
  const faviconUrl = profile?.faviconUrl?.trim();

  return {
    metadataBase: new URL(getSiteUrl()),
    title: profile?.siteTitle ?? FALLBACK_SITE_TITLE,
    description: profile?.siteSubtitle ?? FALLBACK_SITE_SUBTITLE,
    icons: faviconUrl
      ? {
          icon: faviconUrl,
          shortcut: faviconUrl,
          apple: faviconUrl,
        }
      : undefined,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-hidden bg-bg-base font-sans text-text-primary">
        {children}
      </body>
    </html>
  );
}
