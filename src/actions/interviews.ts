"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { application, interview } from "@/db/schema";
import { firstIssue, type ActionResult } from "@/lib/action-result";
import { idSchema, interviewSchema } from "@/lib/validation";
import {
  APPLICATION_NOT_FOUND,
  FAILED,
  SIGNED_OUT,
  currentUserId,
  revalidateApplicationViews,
} from "./shared";

const NOT_FOUND = { ok: false, error: "Interview not found." } as const;

/** Ids of the user's applications, for scoping child rows (hard rule 3). */
function ownedApplicationIds(userId: string) {
  return db
    .select({ id: application.id })
    .from(application)
    .where(eq(application.userId, userId));
}

export async function createInterview(
  applicationId: unknown,
  input: unknown,
): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(applicationId);
  if (!parsedId.success) return APPLICATION_NOT_FOUND;
  const parsed = interviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    const [owned] = await db
      .select({ id: application.id })
      .from(application)
      .where(and(eq(application.id, parsedId.data), eq(application.userId, userId)));
    if (!owned) return APPLICATION_NOT_FOUND;

    await db.insert(interview).values({ ...parsed.data, applicationId: owned.id });

    revalidateApplicationViews(owned.id);
    return { ok: true };
  } catch (error) {
    console.error("createInterview failed", error);
    return FAILED;
  }
}

export async function updateInterview(id: unknown, input: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;
  const parsed = interviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    const [updated] = await db
      .update(interview)
      .set(parsed.data)
      .where(
        and(
          eq(interview.id, parsedId.data),
          inArray(interview.applicationId, ownedApplicationIds(userId)),
        ),
      )
      .returning({ applicationId: interview.applicationId });
    if (!updated) return NOT_FOUND;

    revalidateApplicationViews(updated.applicationId);
    return { ok: true };
  } catch (error) {
    console.error("updateInterview failed", error);
    return FAILED;
  }
}

export async function deleteInterview(id: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;

  try {
    const [deleted] = await db
      .delete(interview)
      .where(
        and(
          eq(interview.id, parsedId.data),
          inArray(interview.applicationId, ownedApplicationIds(userId)),
        ),
      )
      .returning({ applicationId: interview.applicationId });
    if (!deleted) return NOT_FOUND;

    revalidateApplicationViews(deleted.applicationId);
    return { ok: true };
  } catch (error) {
    console.error("deleteInterview failed", error);
    return FAILED;
  }
}
