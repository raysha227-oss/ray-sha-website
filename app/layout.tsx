import { EditorialMotion } from "@/components/layout/editorial-motion";
import type { Metadata } from "next";
import { siteMetadata } from "@/lib/metadata/site";
import "./globals.css";
import "./editorial.css";
import "./atlas.css";
import { SmoothScroll, CurtainTransition } from "@/components/layout/motion";

export const metadata: Metadata = {
  ...siteMetadata,
  icons: {
    icon: [{ url: "/favicon.svg?v=2", type: "image/svg+xml" }],
    shortcut: "/favicon.svg?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Run before paint so the saved appearance applies to the first frame. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-init.js" />
        <link
          rel="preload"
          href="/fonts/inter-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SmoothScroll />
        <EditorialMotion />
        <CurtainTransition />
        {children}
      </body>
    </html>
  );
}
