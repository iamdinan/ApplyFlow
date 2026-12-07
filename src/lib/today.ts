import type { Application } from "@/db/schema";
import type { ApplicationStatus } from "./constants";

// Today view grouping (docs/architecture.md → Today view query). Pure, so it
// runs in the browser where the user's time zone is known, and is unit tested.

export type NextActionItem = Pick<
  Application,
  "id" | "company" | "role" | "status" | "nextActionNote"
> & { nextActionAt: Date };

export type TodayGroups = {
  overdue: NextActionItem[];
  today: NextActionItem[];
  upcoming: NextActionItem[];
};

/** Rows a Today section shows before "Show all". */
export const TODAY_PREVIEW_ROWS = 5;
/** Overdue starts collapsed when it holds more than this many items. */
export const OVERDUE_COLLAPSE_AT = 10;

/** collapsed: no rows · preview: first TODAY_PREVIEW_ROWS · all: every row. */
export type TodaySectionMode = "collapsed" | "preview" | "all";

/** Keeps the Today view short so the stats below stay reachable. */
export function initialSectionMode(section: keyof TodayGroups, count: number): TodaySectionMode {
  return section === "overdue" && count > OVERDUE_COLLAPSE_AT ? "collapsed" : "preview";
}

export function visibleRows<T>(items: readonly T[], mode: TodaySectionMode): readonly T[] {
  if (mode === "collapsed") return [];
  if (mode === "preview") return items.slice(0, TODAY_PREVIEW_ROWS);
  return items;
}

/** Statuses that never show in the Today view. */
export const TODAY_EXCLUDED_STATUSES = ["REJECTED", "GHOSTED"] as const satisfies readonly ApplicationStatus[];

/**
 * The server can't know the user's time zone, so it fetches up to this
 * instant and the browser filters exactly with groupNextActions. The local
 * end of (today + 7 days) is never more than 8 days away; 9 leaves slack.
 */
export function todayQueryUpperBound(now: Date = new Date()): Date {
  return new Date(now.getTime() + 9 * 24 * 60 * 60 * 1000);
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addLocalDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

/** A next action is overdue when its date is before today (local time). */
export function isOverdue(at: Date | null, now: Date = new Date()): boolean {
  return at !== null && at.getTime() < startOfLocalDay(now).getTime();
}

/**
 * Overdue: before today. Today: during today. Upcoming: the next 7 days after
 * today. Later items and excluded statuses are dropped. Each group is sorted
 * by date, earliest first. All in the runtime's local time.
 */
export function groupNextActions(items: NextActionItem[], now: Date = new Date()): TodayGroups {
  const todayStart = startOfLocalDay(now);
  const tomorrowStart = addLocalDays(todayStart, 1);
  const upcomingEnd = addLocalDays(todayStart, 8); // end of today + 7 days

  const groups: TodayGroups = { overdue: [], today: [], upcoming: [] };
  const excluded: readonly ApplicationStatus[] = TODAY_EXCLUDED_STATUSES;
  const sorted = [...items].sort((a, b) => a.nextActionAt.getTime() - b.nextActionAt.getTime());

  for (const item of sorted) {
    if (excluded.includes(item.status)) continue;
    const t = item.nextActionAt.getTime();
    if (t < todayStart.getTime()) groups.overdue.push(item);
    else if (t < tomorrowStart.getTime()) groups.today.push(item);
    else if (t < upcomingEnd.getTime()) groups.upcoming.push(item);
  }
  return groups;
}
