import type { Application, StatusEvent } from "@/db/schema";
import {
  APPLICATION_SOURCES,
  type ApplicationSource,
  type ApplicationStatus,
} from "./constants";

// Dashboard stats (docs/architecture.md → Stats definitions). Pure functions
// over the user's rows: the page queries, these compute. Unit tested.

export type StatsApplication = Pick<Application, "id" | "status" | "source" | "appliedAt">;

export type StatsEvent = Pick<StatusEvent, "applicationId" | "toStatus">;

export type SourceStats = {
  source: ApplicationSource;
  total: number;
  responses: number;
  /** null when total is 0 (shown as "—"). */
  responseRate: number | null;
};

export type Stats = {
  total: number;
  active: number;
  responseRate: number | null;
  interviewRate: number | null;
  offers: number;
  bySource: SourceStats[];
};

const ACTIVE: readonly ApplicationStatus[] = ["APPLIED", "ASSESSMENT", "INTERVIEWING"];
const RESPONDED: readonly ApplicationStatus[] = ["ASSESSMENT", "INTERVIEWING", "OFFER", "REJECTED"];

const rate = (part: number, whole: number) => (whole === 0 ? null : part / whole);

export function computeStats(apps: StatsApplication[], events: StatsEvent[]): Stats {
  // "Ever reached X" = has a status_event with to_status = X.
  const reached = new Map<string, Set<ApplicationStatus>>();
  for (const e of events) {
    let set = reached.get(e.applicationId);
    if (!set) reached.set(e.applicationId, (set = new Set()));
    set.add(e.toStatus);
  }
  const everReached = (id: string, statuses: readonly ApplicationStatus[]) => {
    const set = reached.get(id);
    return set !== undefined && statuses.some((s) => set.has(s));
  };

  // Total = ever reached APPLIED, or applied_at is set.
  const counted = apps.filter((a) => a.appliedAt !== null || everReached(a.id, ["APPLIED"]));
  const responded = counted.filter((a) => everReached(a.id, RESPONDED));
  const interviewed = counted.filter((a) => everReached(a.id, ["INTERVIEWING"]));

  const bySource = APPLICATION_SOURCES.map((source): SourceStats => {
    const total = counted.filter((a) => a.source === source).length;
    const responses = responded.filter((a) => a.source === source).length;
    return { source, total, responses, responseRate: rate(responses, total) };
  });

  return {
    total: counted.length,
    active: apps.filter((a) => ACTIVE.includes(a.status)).length,
    responseRate: rate(responded.length, counted.length),
    interviewRate: rate(interviewed.length, counted.length),
    offers: apps.filter((a) => everReached(a.id, ["OFFER"])).length,
    bySource,
  };
}

/** "42%", or "—" when there's nothing to divide by. */
export function formatRate(value: number | null): string {
  return value === null ? "—" : `${Math.round(value * 100)}%`;
}

export type WeekCount = { weekStart: Date; count: number };

/** Monday 00:00 (local time) of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const daysSinceMonday = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - daysSinceMonday);
}

/**
 * Applications per week (by applied_at) for the last `weeks` weeks up to and
 * including the current one, oldest first, zero-filled. Local time, so it
 * runs in the browser.
 */
export function weeklyApplied(appliedAt: Date[], now: Date = new Date(), weeks = 12): WeekCount[] {
  const current = startOfWeek(now);
  const result: WeekCount[] = Array.from({ length: weeks }, (_, i) => ({
    weekStart: new Date(current.getFullYear(), current.getMonth(), current.getDate() - 7 * (weeks - 1 - i)),
    count: 0,
  }));
  const index = new Map(result.map((w, i) => [w.weekStart.getTime(), i]));
  for (const d of appliedAt) {
    const i = index.get(startOfWeek(d).getTime());
    if (i !== undefined) result[i].count++;
  }
  return result;
}
