import { Container, Text, Title } from "@mantine/core";

export default function Home() {
  return (
    <Container size="sm" py="xl">
      <Title order={1}>Job Application Tracker</Title>
      <Text c="dimmed" mt="sm">
        Track where every application stands and what to do next.
      </Text>
    </Container>
  );
}
