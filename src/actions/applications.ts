"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { application, statusEvent } from "@/db/schema";
import { firstIssue, type ActionResult } from "@/lib/action-result";
import {
  changeStatus as changeStatusInStore,
  statusStore,
  statusStoreInTx,
} from "@/lib/status";
import {
  applicationSchema,
  changeStatusSchema,
  idSchema,
} from "@/lib/validation";
import {
  APPLICATION_NOT_FOUND as NOT_FOUND,
  FAILED,
  SIGNED_OUT,
  currentUserId,
  revalidateApplicationViews,
} from "./shared";

export async function createApplication(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const values = parsed.data;

  try {
    const id = await db.transaction(async (tx) => {
      const now = new Date();
      const [row] = await tx
        .insert(application)
        .values({
          ...values,
          userId,
          appliedAt:
            values.status === "APPLIED" && values.appliedAt === null ? now : values.appliedAt,
        })
        .returning({ id: application.id });
      await tx.insert(statusEvent).values({
        applicationId: row.id,
        fromStatus: null,
        toStatus: values.status,
        createdAt: now,
      });
      return row.id;
    });

    revalidateApplicationViews();
    return { ok: true, data: { id } };
  } catch (error) {
    console.error("createApplication failed", error);
    return FAILED;
  }
}

export async function updateApplication(
  id: unknown,
  input: unknown,
): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const { status, ...fields } = parsed.data;
  const applicationId = parsedId.data;

  try {
    const found = await db.transaction(async (tx) => {
      // Ownership check + field update (status is excluded: hard rule 1).
      const updated = await tx
        .update(application)
        .set(fields)
        .where(and(eq(application.id, applicationId), eq(application.userId, userId)))
        .returning({ id: application.id });
      if (updated.length === 0) return false;

      const result = await changeStatusInStore(statusStoreInTx(tx), {
        applicationId,
        userId,
        toStatus: status,
      });
      return result.ok;
    });
    if (!found) return NOT_FOUND;

    revalidateApplicationViews(applicationId);
    return { ok: true };
  } catch (error) {
    console.error("updateApplication failed", error);
    return FAILED;
  }
}

export async function changeStatus(input: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsed = changeStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    const result = await changeStatusInStore(statusStore(db), {
      applicationId: parsed.data.applicationId,
      userId,
      toStatus: parsed.data.status,
    });
    if (!result.ok) return NOT_FOUND;

    revalidateApplicationViews(parsed.data.applicationId);
    return { ok: true };
  } catch (error) {
    console.error("changeStatus failed", error);
    return FAILED;
  }
}

export async function completeNextAction(id: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;

  try {
    const updated = await db
      .update(application)
      .set({ nextActionAt: null, nextActionNote: null })
      .where(and(eq(application.id, parsedId.data), eq(application.userId, userId)))
      .returning({ id: application.id });
    if (updated.length === 0) return NOT_FOUND;

    revalidateApplicationViews(parsedId.data);
    return { ok: true };
  } catch (error) {
    console.error("completeNextAction failed", error);
    return FAILED;
  }
}

export async function deleteApplication(id: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;

  try {
    // Children (status_event, interview, contact) cascade in the database.
    const deleted = await db
      .delete(application)
      .where(and(eq(application.id, parsedId.data), eq(application.userId, userId)))
      .returning({ id: application.id });
    if (deleted.length === 0) return NOT_FOUND;

    revalidateApplicationViews(parsedId.data);
    return { ok: true };
  } catch (error) {
    console.error("deleteApplication failed", error);
    return FAILED;
  }
}
