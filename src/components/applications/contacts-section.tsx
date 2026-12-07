"use client";

import { useState } from "react";
import {
  Anchor,
  Button,
  Card,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { createContact, deleteContact, updateContact } from "@/actions/contacts";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import type { Contact } from "@/db/schema";
import { contactSchema } from "@/lib/validation";

type ContactItem = Pick<Contact, "id" | "name" | "role" | "email" | "linkedin">;

type FormValues = {
  name: string;
  role: string;
  email: string;
  linkedin: string;
};

// null = closed, "new" = adding, otherwise the contact being edited.
type Editing = null | "new" | ContactItem;

export function ContactsSection({
  applicationId,
  contacts,
}: {
  applicationId: string;
  contacts: ContactItem[];
}) {
  const [editing, setEditing] = useState<Editing>(null);

  return (
    <Card>
      <Group justify="space-between" mb="sm">
        <Title order={4}>Contacts</Title>
        <Button size="xs" variant="light" onClick={() => setEditing("new")}>
          Add contact
        </Button>
      </Group>

      {contacts.length === 0 ? (
        <Text size="sm" c="dimmed">
          No contacts yet. Add recruiters, interviewers or referrers.
        </Text>
      ) : (
        <Stack gap="sm">
          {contacts.map((item) => (
            <Card key={item.id} withBorder padding="sm">
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <div style={{ minWidth: 0 }}>
                  <Text fw={600} size="sm">
                    {item.name}
                  </Text>
                  {item.role && (
                    <Text size="xs" c="dimmed">
                      {item.role}
                    </Text>
                  )}
                  {(item.email || item.linkedin) && (
                    <Group gap="md" mt={6}>
                      {item.email && (
                        <Anchor href={`mailto:${item.email}`} size="sm" style={{ wordBreak: "break-all" }}>
                          {item.email}
                        </Anchor>
                      )}
                      {item.linkedin && (
                        <Anchor
                          href={item.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          size="sm"
                        >
                          LinkedIn ↗
                        </Anchor>
                      )}
                    </Group>
                  )}
                </div>
                <Group gap={4} wrap="nowrap" flex="none">
                  <Button size="compact-xs" variant="subtle" onClick={() => setEditing(item)}>
                    Edit
                  </Button>
                  <ConfirmDeleteButton
                    title="Delete contact?"
                    message={`${item.name} will be removed from this application. This can't be undone.`}
                    successMessage="Contact deleted"
                    onConfirm={() => deleteContact(item.id)}
                  />
                </Group>
              </Group>
            </Card>
          ))}
        </Stack>
      )}

      <Modal
        opened={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add contact" : "Edit contact"}
      >
        {editing !== null && (
          <ContactForm
            applicationId={applicationId}
            contact={editing === "new" ? null : editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Modal>
    </Card>
  );
}

function ContactForm({
  applicationId,
  contact,
  onDone,
}: {
  applicationId: string;
  contact: ContactItem | null;
  onDone: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<FormValues>({
    mode: "uncontrolled",
    initialValues: {
      name: contact?.name ?? "",
      role: contact?.role ?? "",
      email: contact?.email ?? "",
      linkedin: contact?.linkedin ?? "",
    },
    validate: schemaResolver(contactSchema, { sync: true }),
  });

  async function handleSubmit(values: FormValues) {
    setSubmitting(true);
    const result = contact
      ? await updateContact(contact.id, values)
      : await createContact(applicationId, values);
    setSubmitting(false);

    if (!result.ok) {
      notifications.show({ color: "red", title: "Couldn't save", message: result.error });
      return;
    }
    notifications.show({ color: "green", message: contact ? "Contact updated" : "Contact added" });
    onDone();
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
      <Stack>
        <TextInput label="Name" required key={form.key("name")} {...form.getInputProps("name")} />
        <TextInput
          label="Role"
          placeholder="e.g. Recruiter"
          key={form.key("role")}
          {...form.getInputProps("role")}
        />
        <TextInput
          label="Email"
          type="email"
          key={form.key("email")}
          {...form.getInputProps("email")}
        />
        <TextInput
          label="LinkedIn"
          placeholder="https://www.linkedin.com/in/…"
          type="url"
          key={form.key("linkedin")}
          {...form.getInputProps("linkedin")}
        />
        <Group justify="flex-end">
          <Button variant="default" onClick={onDone} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {contact ? "Save changes" : "Add contact"}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
