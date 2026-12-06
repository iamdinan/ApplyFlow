import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/** Current session, or null. Deduplicated per request. */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/**
 * The signed-in, active user; otherwise redirects to /sign-in.
 * Every (app) page calls this (inside a Suspense boundary) before reading data.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session || session.user.deactivatedAt) {
    redirect("/sign-in");
  }
  return session.user;
}
