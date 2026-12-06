import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { application } from "@/db/schema";
import { getSession } from "@/lib/session";

// Helpers shared by the Server Action modules. Not a "use server" file, so
// nothing here is callable from the client.

export const SIGNED_OUT = {
  ok: false,
  error: "You're signed out. Sign in and try again.",
} as const;
export const APPLICATION_NOT_FOUND = { ok: false, error: "Application not found." } as const;
export const FAILED = { ok: false, error: "Something went wrong. Please try again." } as const;

/** The active session user's id, or null when signed out or deactivated. */
export async function currentUserId(): Promise<string | null> {
  const session = await getSession();
  if (!session || session.user.deactivatedAt) return null;
  return session.user.id;
}

export function revalidateApplicationViews(id?: string) {
  revalidatePath("/board");
  revalidatePath("/dashboard");
  if (id) {
    revalidatePath(`/applications/${id}`);
    revalidatePath(`/applications/${id}/edit`);
  }
}

/** True when the application exists and belongs to the user (hard rule 3). */
export async function ownsApplication(userId: string, applicationId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: application.id })
    .from(application)
    .where(and(eq(application.id, applicationId), eq(application.userId, userId)));
  return row !== undefined;
}

/** Subquery of the user's application ids, for scoping child rows (hard rule 3). */
export function ownedApplicationIds(userId: string) {
  return db
    .select({ id: application.id })
    .from(application)
    .where(eq(application.userId, userId));
}
