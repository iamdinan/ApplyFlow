"use client";

import Link from "next/link";
import { Anchor, Badge, Card, Table, Text } from "@mantine/core";
import {
  SOURCE_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
  type ApplicationSource,
  type ApplicationStatus,
} from "@/lib/constants";
import { LocalDate, NextAction } from "./local-date";

export type ApplicationRow = {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  source: ApplicationSource;
  appliedAt: Date | null;
  nextActionAt: Date | null;
  nextActionNote: string | null;
};

// Interim list for M3; the kanban board replaces it in M5.
export function ApplicationsTable({ rows }: { rows: ApplicationRow[] }) {
  return (
    <Card p={0}>
      <Table.ScrollContainer minWidth={720}>
        <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Company / role</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Source</Table.Th>
              <Table.Th>Applied</Table.Th>
              <Table.Th>Next action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row) => (
              <Table.Tr key={row.id}>
                <Table.Td>
                  <Anchor
                    component={Link}
                    href={`/applications/${row.id}/edit`}
                    fw={600}
                    c="bright"
                  >
                    {row.company}
                  </Anchor>
                  <Text size="sm" c="dimmed">
                    {row.role}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={STATUS_COLORS[row.status]}>{STATUS_LABELS[row.status]}</Badge>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{SOURCE_LABELS[row.source]}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">
                    <LocalDate value={row.appliedAt} />
                  </Text>
                </Table.Td>
                <Table.Td>
                  <NextAction at={row.nextActionAt} note={row.nextActionNote} />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Card>
  );
}
