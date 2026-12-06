import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Alert, Center, Paper, Stack, Text, Title } from "@mantine/core";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { getSession } from "@/lib/session";

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <Center mih="100vh" p="md" bg="var(--app-bg-subtle)">
      <Paper withBorder shadow="sm" p="xl" w="100%" maw={400}>
        <Stack>
          <div>
            <Title order={2}>Sign in</Title>
            <Text c="dimmed" size="sm" mt={4}>
              Use your Google account to continue.
            </Text>
          </div>
          <Suspense fallback={null}>
            <RedirectIfSignedIn />
            <SignInError searchParams={searchParams} />
          </Suspense>
          <GoogleSignInButton fullWidth />
        </Stack>
      </Paper>
    </Center>
  );
}

async function RedirectIfSignedIn() {
  const session = await getSession();
  if (session && !session.user.deactivatedAt) {
    redirect("/dashboard");
  }
  return null;
}

async function SignInError({
  searchParams,
}: {
  searchParams: PageProps<"/sign-in">["searchParams"];
}) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <Alert color="red" title="Couldn't sign you in">
      Sign-in was cancelled or your account is not available. Please try again.
    </Alert>
  );
}
