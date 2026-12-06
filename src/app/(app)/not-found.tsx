import { LinkButton } from "@/components/ui/link-button";
import { MessageCard } from "@/components/ui/message-card";

// Shown inside the app shell when a page calls notFound(), e.g. an
// application that doesn't exist or belongs to someone else.
export default function AppNotFound() {
  return (
    <MessageCard
      title="Not found"
      message="This page doesn't exist, or the application was deleted."
    >
      <LinkButton href="/board">Go to board</LinkButton>
      <LinkButton href="/dashboard" variant="default">
        Dashboard
      </LinkButton>
    </MessageCard>
  );
}
