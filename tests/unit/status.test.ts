import { describe, expect, it } from "vitest";
import type { ApplicationStatus } from "@/lib/constants";
import { changeStatus, type StatusRepo, type StatusStore } from "@/lib/status";

type AppRow = { userId: string; status: ApplicationStatus; appliedAt: Date | null; updatedAt: Date };
type EventRow = Parameters<StatusRepo["insertEvent"]>[0];

/** In-memory store with real commit/rollback semantics. */
function memoryStore(apps: Record<string, AppRow>, opts: { failOnInsertEvent?: boolean } = {}) {
  const state = { apps, events: [] as EventRow[], transactions: 0 };

  const store: StatusStore = {
    async transaction(fn) {
      state.transactions++;
      const draft = { apps: structuredClone(state.apps), events: [...state.events] };
      const repo: StatusRepo = {
        async findForUpdate(id, userId) {
          const row = draft.apps[id];
          return row && row.userId === userId ? { status: row.status, appliedAt: row.appliedAt } : null;
        },
        async updateStatus(id, patch) {
          Object.assign(draft.apps[id], patch);
        },
        async insertEvent(event) {
          if (opts.failOnInsertEvent) throw new Error("insert failed");
          draft.events.push(event);
        },
      };
      const result = await fn(repo); // throws → draft discarded (rollback)
      state.apps = draft.apps;
      state.events = draft.events;
      return result;
    },
  };
  return { store, state };
}

const NOW = new Date("2026-12-06T10:00:00Z");
const EARLIER = new Date("2026-11-01T00:00:00Z");

function app(status: ApplicationStatus, appliedAt: Date | null = null): AppRow {
  return { userId: "u1", status, appliedAt, updatedAt: EARLIER };
}

describe("changeStatus", () => {
  it("updates the status and logs an event in one transaction", async () => {
    const { store, state } = memoryStore({ a1: app("WISHLIST") });

    const result = await changeStatus(store, { applicationId: "a1", userId: "u1", toStatus: "ASSESSMENT" }, NOW);

    expect(result).toEqual({ ok: true, changed: true, from: "WISHLIST", to: "ASSESSMENT" });
    expect(state.transactions).toBe(1);
    expect(state.apps.a1.status).toBe("ASSESSMENT");
    expect(state.apps.a1.updatedAt).toEqual(NOW);
    expect(state.events).toEqual([
      { applicationId: "a1", fromStatus: "WISHLIST", toStatus: "ASSESSMENT", createdAt: NOW },
    ]);
  });

  it("sets applied_at when moving to APPLIED and it is empty", async () => {
    const { store, state } = memoryStore({ a1: app("WISHLIST") });
    await changeStatus(store, { applicationId: "a1", userId: "u1", toStatus: "APPLIED" }, NOW);
    expect(state.apps.a1.appliedAt).toEqual(NOW);
  });

  it("keeps an existing applied_at when moving to APPLIED", async () => {
    const { store, state } = memoryStore({ a1: app("ASSESSMENT", EARLIER) });
    await changeStatus(store, { applicationId: "a1", userId: "u1", toStatus: "APPLIED" }, NOW);
    expect(state.apps.a1.appliedAt).toEqual(EARLIER);
  });

  it("does not set applied_at for other statuses", async () => {
    const { store, state } = memoryStore({ a1: app("WISHLIST") });
    await changeStatus(store, { applicationId: "a1", userId: "u1", toStatus: "INTERVIEWING" }, NOW);
    expect(state.apps.a1.appliedAt).toBeNull();
  });

  it("skips same-status changes without writing anything", async () => {
    const { store, state } = memoryStore({ a1: app("APPLIED", EARLIER) });
    const result = await changeStatus(store, { applicationId: "a1", userId: "u1", toStatus: "APPLIED" }, NOW);
    expect(result).toEqual({ ok: true, changed: false });
    expect(state.events).toEqual([]);
    expect(state.apps.a1.updatedAt).toEqual(EARLIER);
  });

  it("returns NOT_FOUND for another user's application", async () => {
    const { store, state } = memoryStore({ a1: app("WISHLIST") });
    const result = await changeStatus(store, { applicationId: "a1", userId: "intruder", toStatus: "OFFER" }, NOW);
    expect(result).toEqual({ ok: false, error: "NOT_FOUND" });
    expect(state.apps.a1.status).toBe("WISHLIST");
    expect(state.events).toEqual([]);
  });

  it("rolls back the status update if logging the event fails", async () => {
    const { store, state } = memoryStore({ a1: app("WISHLIST") }, { failOnInsertEvent: true });
    await expect(
      changeStatus(store, { applicationId: "a1", userId: "u1", toStatus: "APPLIED" }, NOW),
    ).rejects.toThrow("insert failed");
    expect(state.apps.a1.status).toBe("WISHLIST");
    expect(state.apps.a1.appliedAt).toBeNull();
  });
});
