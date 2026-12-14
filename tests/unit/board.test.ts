import { describe, expect, it } from "vitest";
import {
  LIST_OPEN_STATUSES,
  applicationCountLabel,
  chooseBoardView,
  daysSince,
  daysSinceLabel,
  groupByStatus,
  moveCard,
  applyOverrides,
  type BoardCard,
} from "@/lib/board";
import { APPLICATION_STATUSES } from "@/lib/constants";

function card(id: string, overrides: Partial<BoardCard> = {}): BoardCard {
  return {
    id,
    company: `Company ${id}`,
    role: "Engineer",
    status: "WISHLIST",
    source: "OTHER",
    appliedAt: null,
    nextActionAt: null,
    nextActionNote: null,
    updatedAt: new Date("2026-12-01T10:00:00Z"),
    ...overrides,
  };
}

describe("groupByStatus", () => {
  it("has every status column in board order, empty ones included", () => {
    const columns = groupByStatus([]);
    expect(Object.keys(columns)).toEqual([...APPLICATION_STATUSES]);
    for (const status of APPLICATION_STATUSES) expect(columns[status]).toEqual([]);
  });

  it("sorts each column by updatedAt, newest first", () => {
    const columns = groupByStatus([
      card("old", { status: "APPLIED", updatedAt: new Date("2026-12-01T00:00:00Z") }),
      card("new", { status: "APPLIED", updatedAt: new Date("2026-12-05T00:00:00Z") }),
      card("other", { status: "OFFER" }),
    ]);
    expect(columns.APPLIED.map((c) => c.id)).toEqual(["new", "old"]);
    expect(columns.OFFER.map((c) => c.id)).toEqual(["other"]);
  });
});

describe("moveCard / applyOverrides", () => {
  const now = new Date("2026-12-06T12:00:00Z");
  const cards = [
    card("a", { status: "APPLIED", updatedAt: new Date("2026-12-04T00:00:00Z") }),
    card("b", { status: "INTERVIEWING", updatedAt: new Date("2026-12-05T00:00:00Z") }),
  ];

  it("moves a card to the top of the target column without mutating input", () => {
    const moved = moveCard(cards, "a", "INTERVIEWING", now);
    expect(groupByStatus(moved).INTERVIEWING.map((c) => c.id)).toEqual(["a", "b"]);
    expect(groupByStatus(moved).APPLIED).toEqual([]);
    expect(cards[0].status).toBe("APPLIED");
  });

  it("returns the same array for a same-column drop or unknown id", () => {
    expect(moveCard(cards, "a", "APPLIED", now)).toBe(cards);
    expect(moveCard(cards, "missing", "OFFER", now)).toBe(cards);
  });

  it("applies optimistic overrides; no overrides means server state", () => {
    expect(applyOverrides(cards, new Map())).toBe(cards);
    const shown = applyOverrides(cards, new Map([["a", { status: "OFFER", updatedAt: now }]]));
    expect(groupByStatus(shown).OFFER.map((c) => c.id)).toEqual(["a"]);
    expect(groupByStatus(shown).APPLIED).toEqual([]);
  });
});

describe("daysSince", () => {
  it("counts calendar days in local time", () => {
    const now = new Date(2026, 11, 6, 9, 0);
    expect(daysSince(new Date(2026, 11, 6, 23, 0), now)).toBe(0);
    expect(daysSince(new Date(2026, 11, 5, 23, 59), now)).toBe(1);
    expect(daysSince(new Date(2026, 10, 6, 12, 0), now)).toBe(30);
  });

  it("never goes negative", () => {
    expect(daysSince(new Date(2026, 11, 8), new Date(2026, 11, 6))).toBe(0);
  });

  it("labels the count", () => {
    expect(daysSinceLabel(0)).toBe("Applied today");
    expect(daysSinceLabel(1)).toBe("Applied 1 day ago");
    expect(daysSinceLabel(12)).toBe("Applied 12 days ago");
  });
});

describe("chooseBoardView", () => {
  it("defaults to List when nothing is saved", () => {
    expect(chooseBoardView(undefined)).toBe("list");
    expect(chooseBoardView(null)).toBe("list");
  });

  it("uses a saved choice", () => {
    expect(chooseBoardView("board")).toBe("board");
    expect(chooseBoardView("list")).toBe("list");
  });

  it("ignores unknown saved values", () => {
    expect(chooseBoardView("kanban")).toBe("list");
    expect(chooseBoardView("")).toBe("list");
    expect(chooseBoardView(42)).toBe("list");
  });
});

describe("list sections", () => {
  it("open every status except Rejected and Ghosted, in board order", () => {
    expect(LIST_OPEN_STATUSES).toEqual(["WISHLIST", "APPLIED", "ASSESSMENT", "INTERVIEWING", "OFFER"]);
  });
});

describe("applicationCountLabel", () => {
  it("uses the singular only for one", () => {
    expect(applicationCountLabel(0)).toBe("0 applications");
    expect(applicationCountLabel(1)).toBe("1 application");
    expect(applicationCountLabel(2)).toBe("2 applications");
  });
});
