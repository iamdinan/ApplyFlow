"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";
import { redactAnalyticsUrl } from "@/lib/analytics";

const redact: BeforeSend = (event) => ({ ...event, url: redactAnalyticsUrl(event.url) });

/** Vercel Web Analytics. What it collects is described on /privacy. */
export function SiteAnalytics() {
  return <Analytics beforeSend={redact} />;
}
