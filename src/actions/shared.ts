import { revalidatePath } from "next/cache";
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
