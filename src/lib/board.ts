import type { Application } from "@/db/schema";
import { APPLICATION_STATUSES, type ApplicationStatus } from "./constants";

// Pure board logic (no React, no DB) so it can be unit tested.

export type BoardCard = Pick<
  Application,
  | "id"
  | "company"
  | "role"
  | "status"
  | "source"
  | "appliedAt"
  | "nextActionAt"
  | "nextActionNote"
  | "updatedAt"
>;

const DAY_MS = 24 * 60 * 60 * 1000;

/** One list per status, in board order; each sorted by updatedAt, newest first. */
export function groupByStatus(cards: BoardCard[]): Record<ApplicationStatus, BoardCard[]> {
  const columns = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, [] as BoardCard[]]),
  ) as Record<ApplicationStatus, BoardCard[]>;
  for (const card of cards) columns[card.status].push(card);
  for (const status of APPLICATION_STATUSES) {
    columns[status].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
  return columns;
}

/**
 * Optimistic move: the card takes the new status and goes to the top of its
 * column (the server bumps updated_at too). Returns the same array when the
 * card is missing or already in that column.
 */
export function moveCard(
  cards: BoardCard[],
  id: string,
  status: ApplicationStatus,
  now: Date = new Date(),
): BoardCard[] {
  const card = cards.find((c) => c.id === id);
  if (!card || card.status === status) return cards;
  return cards.map((c) => (c.id === id ? { ...c, status, updatedAt: now } : c));
}

/** A move shown before the server confirms it. */
export type CardOverride = { status: ApplicationStatus; updatedAt: Date };

/**
 * Server cards with optimistic moves applied on top. Rolling back a failed
 * move is just dropping its override.
 */
export function applyOverrides(
  cards: BoardCard[],
  overrides: ReadonlyMap<string, CardOverride>,
): BoardCard[] {
  let result = cards;
  for (const [id, o] of overrides) result = moveCard(result, id, o.status, o.updatedAt);
  return result;
}

export const BOARD_VIEWS = ["list", "board"] as const;
export type BoardView = (typeof BOARD_VIEWS)[number];

/** localStorage key for the user's Board / List choice on this device. */
export const BOARD_VIEW_STORAGE_KEY = "applyflow:board-view";

export function isBoardView(value: unknown): value is BoardView {
  return BOARD_VIEWS.some((v) => v === value);
}

/** The view `/board` shows when nothing is saved, on every screen size (decision 018). */
export const DEFAULT_BOARD_VIEW: BoardView = "list";

/** Which view to show on `/board`: the saved choice, or the default without one (or with an unknown value). */
export function chooseBoardView(saved: unknown): BoardView {
  return isBoardView(saved) ? saved : DEFAULT_BOARD_VIEW;
}

/** List sections that start collapsed: closed applications. */
export const LIST_COLLAPSED_STATUSES: readonly ApplicationStatus[] = ["REJECTED", "GHOSTED"];

/** List sections that start open. */
export const LIST_OPEN_STATUSES: ApplicationStatus[] = APPLICATION_STATUSES.filter(
  (status) => !LIST_COLLAPSED_STATUSES.includes(status),
);

/** "1 application", "3 applications": for status section labels. */
export function applicationCountLabel(count: number): string {
  return `${count} ${count === 1 ? "application" : "applications"}`;
}

/** Whole calendar days from `from` to `now`, in local time. */
export function daysSince(from: Date, now: Date = new Date()): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / DAY_MS));
}

export function daysSinceLabel(days: number): string {
  if (days === 0) return "Applied today";
  if (days === 1) return "Applied 1 day ago";
  return `Applied ${days} days ago`;
}
