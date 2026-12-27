import { describe, expect, it } from "vitest";
import { redactAnalyticsUrl } from "@/lib/analytics";

const ID = "3f2b8c1e-6d0a-4c55-9a5e-0f7b1c2d3e4f";

describe("redactAnalyticsUrl", () => {
  it.each([
    ["https://x.test/", "https://x.test/"],
    ["https://x.test/applications/new", "https://x.test/applications/new"],
    [`https://x.test/applications/${ID}`, "https://x.test/applications/[id]"],
    [`https://x.test/applications/${ID}/edit`, "https://x.test/applications/[id]/edit"],
    ["https://x.test/sign-in?error=denied#top", "https://x.test/sign-in"],
  ])("%s → %s", (url, expected) => {
    expect(redactAnalyticsUrl(url)).toBe(expected);
  });
});
