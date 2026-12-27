/**
 * The page address as it may be sent to Vercel Analytics: no query string or
 * hash, and application IDs replaced, so visits can't be tied to a record.
 */
export function redactAnalyticsUrl(url: string): string {
  const { origin, pathname } = new URL(url);
  return origin + pathname.replace(/^\/applications\/(?!new(?:\/|$))[^/]+/, "/applications/[id]");
}
