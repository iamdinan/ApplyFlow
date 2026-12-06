import { and, eq } from "drizzle-orm";
import type { Db, Tx } from "@/db";
import { application, statusEvent } from "@/db/schema";
import type { ApplicationStatus } from "./constants";

// The ONLY place application.status changes (AGENTS.md hard rule 1).
// The logic runs against a small store interface so it can be unit tested;
// the Drizzle store below runs it inside one database transaction.

export interface StatusRepo {
  /** Locks and returns the application if it belongs to the user. */
  findForUpdate(
    applicationId: string,
    userId: string,
  ): Promise<{ status: ApplicationStatus; appliedAt: Date | null } | null>;
  updateStatus(
    applicationId: string,
    patch: { status: ApplicationStatus; appliedAt?: Date; updatedAt: Date },
  ): Promise<void>;
  insertEvent(event: {
    applicationId: string;
    fromStatus: ApplicationStatus | null;
    toStatus: ApplicationStatus;
    createdAt: Date;
  }): Promise<void>;
}

export interface StatusStore {
  transaction<T>(fn: (repo: StatusRepo) => Promise<T>): Promise<T>;
}

export type ChangeStatusResult =
  | { ok: true; changed: false }
  | { ok: true; changed: true; from: ApplicationStatus; to: ApplicationStatus }
  | { ok: false; error: "NOT_FOUND" };

export function changeStatus(
  store: StatusStore,
  input: { applicationId: string; userId: string; toStatus: ApplicationStatus },
  now: Date = new Date(),
): Promise<ChangeStatusResult> {
  return store.transaction(async (repo) => {
    const current = await repo.findForUpdate(input.applicationId, input.userId);
    if (!current) return { ok: false, error: "NOT_FOUND" };

    if (current.status === input.toStatus) return { ok: true, changed: false };

    await repo.updateStatus(input.applicationId, {
      status: input.toStatus,
      updatedAt: now,
      ...(input.toStatus === "APPLIED" && current.appliedAt === null
        ? { appliedAt: now }
        : {}),
    });
    await repo.insertEvent({
      applicationId: input.applicationId,
      fromStatus: current.status,
      toStatus: input.toStatus,
      createdAt: now,
    });

    return { ok: true, changed: true, from: current.status, to: input.toStatus };
  });
}

function drizzleStatusRepo(tx: Tx): StatusRepo {
  return {
    async findForUpdate(applicationId, userId) {
      const [row] = await tx
        .select({ status: application.status, appliedAt: application.appliedAt })
        .from(application)
        .where(and(eq(application.id, applicationId), eq(application.userId, userId)))
        .for("update");
      return row ?? null;
    },
    async updateStatus(applicationId, patch) {
      await tx.update(application).set(patch).where(eq(application.id, applicationId));
    },
    async insertEvent(event) {
      await tx.insert(statusEvent).values(event);
    },
  };
}

/** Opens its own transaction. */
export function statusStore(db: Db): StatusStore {
  return { transaction: (fn) => db.transaction((tx) => fn(drizzleStatusRepo(tx))) };
}

/** Joins a transaction the caller already opened. */
export function statusStoreInTx(tx: Tx): StatusStore {
  return { transaction: (fn) => fn(drizzleStatusRepo(tx)) };
}
