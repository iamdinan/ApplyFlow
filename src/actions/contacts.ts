"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { application, contact } from "@/db/schema";
import { firstIssue, type ActionResult } from "@/lib/action-result";
import { idSchema, contactSchema } from "@/lib/validation";
import {
  APPLICATION_NOT_FOUND,
  FAILED,
  SIGNED_OUT,
  currentUserId,
  ownedApplicationIds,
  revalidateApplicationViews,
} from "./shared";

const NOT_FOUND = { ok: false, error: "Contact not found." } as const;

export async function createContact(
  applicationId: unknown,
  input: unknown,
): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(applicationId);
  if (!parsedId.success) return APPLICATION_NOT_FOUND;
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    const [owned] = await db
      .select({ id: application.id })
      .from(application)
      .where(and(eq(application.id, parsedId.data), eq(application.userId, userId)));
    if (!owned) return APPLICATION_NOT_FOUND;

    await db.insert(contact).values({ ...parsed.data, applicationId: owned.id });

    revalidateApplicationViews(owned.id);
    return { ok: true };
  } catch (error) {
    console.error("createContact failed", error);
    return FAILED;
  }
}

export async function updateContact(id: unknown, input: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  try {
    const [updated] = await db
      .update(contact)
      .set(parsed.data)
      .where(
        and(
          eq(contact.id, parsedId.data),
          inArray(contact.applicationId, ownedApplicationIds(userId)),
        ),
      )
      .returning({ applicationId: contact.applicationId });
    if (!updated) return NOT_FOUND;

    revalidateApplicationViews(updated.applicationId);
    return { ok: true };
  } catch (error) {
    console.error("updateContact failed", error);
    return FAILED;
  }
}

export async function deleteContact(id: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return SIGNED_OUT;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return NOT_FOUND;

  try {
    const [deleted] = await db
      .delete(contact)
      .where(
        and(
          eq(contact.id, parsedId.data),
          inArray(contact.applicationId, ownedApplicationIds(userId)),
        ),
      )
      .returning({ applicationId: contact.applicationId });
    if (!deleted) return NOT_FOUND;

    revalidateApplicationViews(deleted.applicationId);
    return { ok: true };
  } catch (error) {
    console.error("deleteContact failed", error);
    return FAILED;
  }
}
