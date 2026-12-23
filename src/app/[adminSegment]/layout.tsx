import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidAdminSegment } from "@/server/auth/admin-segment";

export const instant = false;

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminSegmentLayout({
  children,
  params,
}: LayoutProps<"/[adminSegment]">) {
  const { adminSegment } = await params;

  if (!isValidAdminSegment(adminSegment)) {
    notFound();
  }

  return children;
}
