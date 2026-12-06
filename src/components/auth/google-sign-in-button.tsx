"use client";

import { useState } from "react";
import { Button, type ButtonProps } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { authClient } from "@/lib/auth-client";

export function GoogleSignInButton(props: ButtonProps) {
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      errorCallbackURL: "/sign-in",
    });
    // On success the browser is redirected to Google, so only errors return here.
    if (error) {
      setLoading(false);
      notifications.show({
        color: "red",
        title: "Sign-in failed",
        message: error.message ?? "Could not start Google sign-in.",
      });
    }
  }

  return (
    <Button onClick={signIn} loading={loading} {...props}>
      Sign in with Google
    </Button>
  );
}
