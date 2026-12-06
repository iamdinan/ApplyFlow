import {
  APPLICATION_STATUSES,
  type ApplicationSource,
  type ApplicationStatus,
} from "./constants";

// Pure board logic (no React, no DB) so it can be unit tested.

export type BoardCard = {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  source: ApplicationSource;
  appliedAt: Date | null;
  nextActionAt: Date | null;
  nextActionNote: string | null;
  updatedAt: Date;
};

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

/** Rollback: put a card's status and updatedAt back to an earlier snapshot. */
export function restoreCard(cards: BoardCard[], snapshot: BoardCard): BoardCard[] {
  return cards.map((c) =>
    c.id === snapshot.id
      ? { ...c, status: snapshot.status, updatedAt: snapshot.updatedAt }
      : c,
  );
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
