import { z } from "zod";
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  INTERVIEW_TYPES,
} from "./constants";

// Shared by client forms (Mantine schemaResolver) and Server Actions.
// Forms hold "" for empty optional fields; these helpers turn that into null.

const DAY_MS = 24 * 60 * 60 * 1000;

const emptyToNull = (value: unknown) =>
  value === "" || value === undefined ? null : value;

const optionalText = (max: number, label: string) =>
  z.preprocess(
    (v) => emptyToNull(typeof v === "string" ? v.trim() : v),
    z.string().max(max, `${label} must be ${max} characters or fewer`).nullable(),
  );

/** Date picker values ("YYYY-MM-DD" strings) or Date objects. */
const optionalDate = z.preprocess(
  emptyToNull,
  z.coerce.date({ error: "Enter a valid date" }).nullable(),
);

const optionalUrl = (label: string) =>
  z.preprocess(
    (v) => emptyToNull(typeof v === "string" ? v.trim() : v),
    z
      .url({ protocol: /^https?$/, error: `${label} must be a valid http(s) URL` })
      .nullable(),
  );

const requiredText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

export const idSchema = z.uuid({ error: "Invalid id" });

export const applicationStatusSchema = z.enum(APPLICATION_STATUSES);
export const applicationSourceSchema = z.enum(APPLICATION_SOURCES);

export const applicationSchema = z
  .object({
    company: requiredText(200, "Company"),
    role: requiredText(200, "Role"),
    status: applicationStatusSchema,
    source: applicationSourceSchema,
    jobUrl: optionalUrl("Job URL"),
    // Date-only fields arrive as local midnight; a day of slack covers time zones.
    appliedAt: optionalDate.refine(
      (d) => d === null || d.getTime() <= Date.now() + DAY_MS,
      "Applied date can't be in the future",
    ),
    resumeVersion: optionalText(100, "Resume version"),
    nextActionAt: optionalDate,
    nextActionNote: optionalText(300, "Next action note"),
    notes: optionalText(5000, "Notes"),
  })
  .refine((v) => v.nextActionAt === null || v.nextActionNote !== null, {
    path: ["nextActionNote"],
    message: "Add a note for the next action",
  });

export type ApplicationInput = z.output<typeof applicationSchema>;

export const changeStatusSchema = z.object({
  applicationId: idSchema,
  status: applicationStatusSchema,
});
export type ChangeStatusInput = z.output<typeof changeStatusSchema>;

export const interviewSchema = z.object({
  round: z.coerce
    .number({ error: "Round must be a number" })
    .int("Round must be a whole number")
    .min(1, "Round must be at least 1")
    .max(20, "Round must be 20 or less"),
  type: z.enum(INTERVIEW_TYPES),
  scheduledAt: optionalDate,
  notes: optionalText(5000, "Notes"),
});
export type InterviewInput = z.output<typeof interviewSchema>;

export const contactSchema = z.object({
  name: requiredText(200, "Name"),
  role: optionalText(100, "Role"),
  email: z.preprocess(
    (v) => emptyToNull(typeof v === "string" ? v.trim() : v),
    z.email({ error: "Enter a valid email" }).nullable(),
  ),
  linkedin: optionalUrl("LinkedIn"),
});
export type ContactInput = z.output<typeof contactSchema>;

/** Deleting an account (soft delete) requires typing DELETE to confirm. */
export const DELETE_ACCOUNT_CONFIRMATION = "DELETE";
export const deleteAccountSchema = z.object({
  confirm: z.literal(DELETE_ACCOUNT_CONFIRMATION, {
    error: `Type ${DELETE_ACCOUNT_CONFIRMATION} to confirm`,
  }),
});
export type DeleteAccountInput = z.output<typeof deleteAccountSchema>;
