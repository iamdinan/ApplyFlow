import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/notifications/styles.css";
import "./globals.css";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { Providers } from "@/components/layout/providers";
import { SiteAnalytics } from "@/components/layout/site-analytics";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Next.js fills in the title, description and image of each page.
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: "./" },
  twitter: { card: "summary_large_image" },
  // Proves ownership of the site to Google Search Console. Must stay in place.
  verification: { google: "wbgPC9d94LGoQ8UvXyY0BGv1LpvDhx5ZFJ0WtIK9j4M" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable} {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <Providers>{children}</Providers>
        <SiteAnalytics />
      </body>
    </html>
  );
}
