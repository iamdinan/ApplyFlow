"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { notifications } from "@mantine/notifications";
import { authClient } from "@/lib/auth-client";

/** Signs out and returns to the landing page; shows a toast on failure. */
export function useSignOut() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    const { error } = await authClient.signOut();
    if (error) {
      setSigningOut(false);
      notifications.show({
        color: "red",
        title: "Sign-out failed",
        message: error.message ?? "Please try again.",
      });
      return;
    }
    router.push("/");
    router.refresh();
  }

  return { signOut, signingOut };
}
