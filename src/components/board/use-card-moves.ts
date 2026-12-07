"use client";

import { useState } from "react";
import { changeStatus } from "@/actions/applications";
import type { ActionResult } from "@/lib/action-result";
import { applyOverrides, type BoardCard, type CardOverride } from "@/lib/board";
import type { ApplicationStatus } from "@/lib/constants";

type Move = CardOverride & { pending: boolean };

/**
 * Optimistic status changes on top of the server's cards, shared by the board
 * and list views. A move stays until fresh server data arrives after it is
 * confirmed; a failed move is dropped, which puts the card back.
 */
export function useCardMoves(serverCards: BoardCard[]) {
  const [moves, setMoves] = useState<ReadonlyMap<string, Move>>(new Map());
  const [prevServerCards, setPrevServerCards] = useState(serverCards);
  if (serverCards !== prevServerCards) {
    setPrevServerCards(serverCards);
    setMoves((current) => new Map([...current].filter(([, move]) => move.pending)));
  }

  const cards = applyOverrides(serverCards, moves);

  function isPending(id: string): boolean {
    return moves.get(id)?.pending ?? false;
  }

  function updateMoves(fn: (next: Map<string, Move>) => void) {
    setMoves((current) => {
      const next = new Map(current);
      fn(next);
      return next;
    });
  }

  /** Shows the move at once, then saves it through `changeStatus()`. */
  async function moveCard(card: BoardCard, to: ApplicationStatus): Promise<ActionResult> {
    updateMoves((next) => next.set(card.id, { status: to, updatedAt: new Date(), pending: true }));
    const result = await changeStatus({ applicationId: card.id, status: to });
    if (result.ok) {
      updateMoves((next) => {
        const move = next.get(card.id);
        if (move) next.set(card.id, { ...move, pending: false });
      });
    } else {
      updateMoves((next) => next.delete(card.id));
    }
    return result;
  }

  return { cards, isPending, moveCard };
}

export type CardMoves = ReturnType<typeof useCardMoves>;
