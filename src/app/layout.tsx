import type { Metadata } from "next";
import { Inter } from "next/font/google";
import {
  FALLBACK_SITE_SUBTITLE,
  FALLBACK_SITE_TITLE,
  getSiteUrl,
} from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: FALLBACK_SITE_TITLE,
  description: FALLBACK_SITE_SUBTITLE,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-hidden bg-bg-base font-sans text-text-primary">
        {children}
      </body>
    </html>
  );
}
