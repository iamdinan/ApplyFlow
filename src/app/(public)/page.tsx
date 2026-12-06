import { Container, Stack, Text, Title } from "@mantine/core";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export default function LandingPage() {
  return (
    <Container size="sm" py={96}>
      <Stack gap="lg" align="flex-start">
        <Title order={1}>Job Application Tracker</Title>
        <Text size="lg" c="dimmed">
          See where every application stands, what needs doing next, and which
          sources actually get responses.
        </Text>
        <GoogleSignInButton size="md" />
      </Stack>
    </Container>
  );
}
