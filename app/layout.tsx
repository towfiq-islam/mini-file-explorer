import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini File Explorer",
  description: "A mini file manager built with Next.js, TypeScript & Tailwind CSS",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="h-screen overflow-hidden">{children}</body>
    </html>
  );
}
