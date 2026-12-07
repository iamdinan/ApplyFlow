import { describe, expect, it } from "vitest";
import {
  groupNextActions,
  initialSectionMode,
  OVERDUE_COLLAPSE_AT,
  TODAY_PREVIEW_ROWS,
  visibleRows,
  isOverdue,
  todayQueryUpperBound,
  type NextActionItem,
} from "@/lib/today";

// Local times: the grouping is done in the runtime's time zone.
const NOW = new Date(2026, 11, 6, 15, 30); // Sun 6 Dec 2026, 15:30 local

function item(id: string, at: Date, overrides: Partial<NextActionItem> = {}): NextActionItem {
  return {
    id,
    company: `Company ${id}`,
    role: "Engineer",
    status: "APPLIED",
    nextActionAt: at,
    nextActionNote: "Follow up",
    ...overrides,
  };
}

const ids = (list: NextActionItem[]) => list.map((i) => i.id);

describe("groupNextActions", () => {
  it("splits into overdue, today and the next 7 days", () => {
    const groups = groupNextActions(
      [
        item("yesterday", new Date(2026, 11, 5)),
        item("today-midnight", new Date(2026, 11, 6)),
        item("today-late", new Date(2026, 11, 6, 23, 59)),
        item("tomorrow", new Date(2026, 11, 7)),
        item("day7", new Date(2026, 11, 13, 23, 59)),
        item("day8", new Date(2026, 11, 14)),
      ],
      NOW,
    );
    expect(ids(groups.overdue)).toEqual(["yesterday"]);
    expect(ids(groups.today)).toEqual(["today-midnight", "today-late"]);
    expect(ids(groups.upcoming)).toEqual(["tomorrow", "day7"]);
  });

  it("excludes rejected and ghosted applications", () => {
    const groups = groupNextActions(
      [
        item("rejected", new Date(2026, 11, 5), { status: "REJECTED" }),
        item("ghosted", new Date(2026, 11, 6), { status: "GHOSTED" }),
        item("wishlist", new Date(2026, 11, 6), { status: "WISHLIST" }),
      ],
      NOW,
    );
    expect(ids(groups.overdue)).toEqual([]);
    expect(ids(groups.today)).toEqual(["wishlist"]);
  });

  it("sorts each group earliest first", () => {
    const groups = groupNextActions(
      [item("b", new Date(2026, 11, 3)), item("a", new Date(2026, 10, 20))],
      NOW,
    );
    expect(ids(groups.overdue)).toEqual(["a", "b"]);
  });

  it("returns empty groups for no items", () => {
    expect(groupNextActions([], NOW)).toEqual({ overdue: [], today: [], upcoming: [] });
  });
});

describe("todayQueryUpperBound", () => {
  it("reaches past the end of today + 7 days in any time zone", () => {
    // Local end of (today + 7 days) is at most 8 days after any instant.
    const bound = todayQueryUpperBound(NOW);
    expect(bound.getTime() - NOW.getTime()).toBeGreaterThanOrEqual(8 * 24 * 3600 * 1000);
  });
});

describe("isOverdue", () => {
  it("is true before today and false from the start of today", () => {
    expect(isOverdue(new Date(2026, 11, 5, 23, 59), NOW)).toBe(true);
    expect(isOverdue(new Date(2026, 11, 6, 0, 0), NOW)).toBe(false);
    expect(isOverdue(new Date(2026, 11, 7), NOW)).toBe(false);
  });

  it("is false without a date", () => {
    expect(isOverdue(null, NOW)).toBe(false);
  });
});

describe("initialSectionMode", () => {
  it("collapses overdue only past the threshold", () => {
    expect(initialSectionMode("overdue", OVERDUE_COLLAPSE_AT)).toBe("preview");
    expect(initialSectionMode("overdue", OVERDUE_COLLAPSE_AT + 1)).toBe("collapsed");
  });

  it("never collapses today or upcoming", () => {
    expect(initialSectionMode("today", 100)).toBe("preview");
    expect(initialSectionMode("upcoming", 100)).toBe("preview");
  });
});

describe("visibleRows", () => {
  const rows = Array.from({ length: 12 }, (_, i) => i);

  it("shows nothing when collapsed", () => {
    expect(visibleRows(rows, "collapsed")).toEqual([]);
  });

  it("shows the first TODAY_PREVIEW_ROWS in preview", () => {
    expect(visibleRows(rows, "preview")).toEqual(rows.slice(0, TODAY_PREVIEW_ROWS));
  });

  it("shows every row when expanded", () => {
    expect(visibleRows(rows, "all")).toEqual(rows);
  });
});
