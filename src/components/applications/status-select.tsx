"use client";

import { useState } from "react";
import { Select } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { changeStatus } from "@/actions/applications";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/constants";

const options = APPLICATION_STATUSES.map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

function isStatus(value: string | null): value is ApplicationStatus {
  return APPLICATION_STATUSES.some((s) => s === value);
}

/** Changes status in place (optimistic, rolled back with a toast on failure). */
export function StatusSelect({
  applicationId,
  status,
}: {
  applicationId: string;
  status: ApplicationStatus;
}) {
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  // Follow the server value after revalidation.
  const [serverStatus, setServerStatus] = useState(status);
  if (status !== serverStatus) {
    setServerStatus(status);
    setValue(status);
  }

  async function handleChange(next: string | null) {
    if (!isStatus(next) || next === value) return;
    const previous = value;
    setValue(next);
    setSaving(true);
    const result = await changeStatus({ applicationId, status: next });
    setSaving(false);
    if (!result.ok) {
      setValue(previous);
      notifications.show({
        color: "red",
        title: "Couldn't change status",
        message: result.error,
      });
      return;
    }
    notifications.show({ color: "green", message: `Moved to ${STATUS_LABELS[next]}` });
  }

  return (
    <Select
      label="Status"
      data={options}
      value={value}
      onChange={handleChange}
      allowDeselect={false}
      disabled={saving}
      w={200}
    />
  );
}
