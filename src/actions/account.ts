"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { session, user } from "@/db/schema";
import { firstIssue, type ActionResult } from "@/lib/action-result";
import { auth } from "@/lib/auth";
import { deleteAccountSchema } from "@/lib/validation";
import { FAILED, SIGNED_OUT, currentUserId } from "./shared";

/**
 * Soft delete (decision 010): mark the user deactivated and end every
 * session. No application data is removed; it stays hidden because every
 * query is scoped to a session user and a deactivated user can't sign in.
 */
export async function deleteAccount(input: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsed = deleteAccountSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    await db.transaction(async (tx) => {
      await tx.update(user).set({ deactivatedAt: new Date() }).where(eq(user.id, userId));
      await tx.delete(session).where(eq(session.userId, userId));
    });
  } catch (error) {
    console.error("deleteAccount failed", error);
    return FAILED;
  }

  // Clear this browser's session cookie. The session row is already gone,
  // so a failure here only leaves a dead cookie behind.
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch (error) {
    console.error("deleteAccount: clearing the session cookie failed", error);
  }
  return { ok: true };
}
