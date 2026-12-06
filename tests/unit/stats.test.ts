import { describe, expect, it } from "vitest";
import type { ApplicationStatus } from "@/lib/constants";
import {
  computeStats,
  formatRate,
  startOfWeek,
  weeklyApplied,
  type StatsApplication,
  type StatsEvent,
} from "@/lib/stats";

const APPLIED_AT = new Date("2026-11-20T00:00:00Z");

function app(id: string, overrides: Partial<StatsApplication> = {}): StatsApplication {
  return { id, status: "WISHLIST", source: "OTHER", appliedAt: null, ...overrides };
}

/** Events for an application that went through `path` (first = creation). */
function path(id: string, ...statuses: ApplicationStatus[]): StatsEvent[] {
  return statuses.map((toStatus) => ({ applicationId: id, toStatus }));
}

describe("computeStats", () => {
  it("shows zeros and — rates with no data", () => {
    const stats = computeStats([], []);
    expect(stats).toMatchObject({ total: 0, active: 0, offers: 0, responseRate: null, interviewRate: null });
    expect(stats.bySource.every((s) => s.total === 0 && s.responseRate === null)).toBe(true);
  });

  it("counts an application in total if it ever reached APPLIED or has applied_at", () => {
    const stats = computeStats(
      [
        app("wish"), // never applied
        app("via-event", { status: "REJECTED" }),
        app("via-date", { status: "WISHLIST", appliedAt: APPLIED_AT }),
      ],
      [...path("wish", "WISHLIST"), ...path("via-event", "WISHLIST", "APPLIED", "REJECTED"), ...path("via-date", "WISHLIST")],
    );
    expect(stats.total).toBe(2);
  });

  it("counts active by current status", () => {
    const stats = computeStats(
      [
        app("a", { status: "APPLIED" }),
        app("b", { status: "ASSESSMENT" }),
        app("c", { status: "INTERVIEWING" }),
        app("d", { status: "OFFER" }),
        app("e", { status: "WISHLIST" }),
      ],
      [],
    );
    expect(stats.active).toBe(3);
  });

  it("uses ever-reached statuses for rates and offers, regardless of current status", () => {
    const apps = [
      app("rejected-after-interview", { status: "REJECTED", source: "LINKEDIN" }),
      app("offer", { status: "OFFER", source: "REFERRAL" }),
      app("ghosted", { status: "GHOSTED", source: "LINKEDIN" }),
      app("waiting", { status: "APPLIED", source: "LINKEDIN" }),
    ];
    const events = [
      ...path("rejected-after-interview", "APPLIED", "INTERVIEWING", "REJECTED"),
      ...path("offer", "WISHLIST", "APPLIED", "ASSESSMENT", "INTERVIEWING", "OFFER"),
      ...path("ghosted", "APPLIED", "GHOSTED"),
      ...path("waiting", "APPLIED"),
    ];
    const stats = computeStats(apps, events);
    expect(stats.total).toBe(4);
    expect(stats.responseRate).toBe(0.5); // rejected-after-interview, offer
    expect(stats.interviewRate).toBe(0.5);
    expect(stats.offers).toBe(1);
  });

  it("only counts responses from applications in the total", () => {
    // Straight to INTERVIEWING without ever being APPLIED or dated: not in total.
    const stats = computeStats([app("x", { status: "INTERVIEWING" })], path("x", "WISHLIST", "INTERVIEWING"));
    expect(stats.total).toBe(0);
    expect(stats.responseRate).toBeNull();
    expect(stats.interviewRate).toBeNull();
  });

  it("groups total and response rate by source, every source listed in order", () => {
    const stats = computeStats(
      [
        app("l1", { source: "LINKEDIN", appliedAt: APPLIED_AT }),
        app("l2", { source: "LINKEDIN", appliedAt: APPLIED_AT }),
        app("r1", { source: "REFERRAL", appliedAt: APPLIED_AT }),
      ],
      [...path("l1", "APPLIED", "REJECTED"), ...path("l2", "APPLIED"), ...path("r1", "APPLIED", "ASSESSMENT")],
    );
    expect(stats.bySource.map((s) => s.source)).toEqual(["LINKEDIN", "REFERRAL", "CAREERS_PAGE", "CAMPUS", "OTHER"]);
    expect(stats.bySource[0]).toEqual({ source: "LINKEDIN", total: 2, responses: 1, responseRate: 0.5 });
    expect(stats.bySource[1]).toEqual({ source: "REFERRAL", total: 1, responses: 1, responseRate: 1 });
    expect(stats.bySource[2].responseRate).toBeNull();
  });
});

describe("formatRate", () => {
  it("formats as a whole percentage, or — for null", () => {
    expect(formatRate(null)).toBe("—");
    expect(formatRate(0)).toBe("0%");
    expect(formatRate(2 / 3)).toBe("67%");
    expect(formatRate(1)).toBe("100%");
  });
});

describe("weekly applied", () => {
  // Local times. Sun 6 Dec 2026 → week starts Mon 30 Nov.
  const NOW = new Date(2026, 11, 6, 12, 0);

  it("starts weeks on Monday", () => {
    expect(startOfWeek(NOW)).toEqual(new Date(2026, 10, 30));
    expect(startOfWeek(new Date(2026, 10, 30, 0, 0))).toEqual(new Date(2026, 10, 30));
    expect(startOfWeek(new Date(2026, 10, 29, 23, 59))).toEqual(new Date(2026, 10, 23));
  });

  it("returns the last N weeks oldest first, zero-filled", () => {
    const weeks = weeklyApplied([], NOW, 4);
    expect(weeks.map((w) => w.weekStart)).toEqual([
      new Date(2026, 10, 9),
      new Date(2026, 10, 16),
      new Date(2026, 10, 23),
      new Date(2026, 10, 30),
    ]);
    expect(weeks.every((w) => w.count === 0)).toBe(true);
  });

  it("counts applied dates into their week and drops older ones", () => {
    const weeks = weeklyApplied(
      [
        new Date(2026, 11, 6), // this week
        new Date(2026, 10, 30), // this week (Monday)
        new Date(2026, 10, 29), // last week (Sunday)
        new Date(2026, 9, 1), // too old
      ],
      NOW,
      4,
    );
    expect(weeks.map((w) => w.count)).toEqual([0, 0, 1, 2]);
  });
});
