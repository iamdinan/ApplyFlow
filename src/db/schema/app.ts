import { relations } from "drizzle-orm";
import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  INTERVIEW_TYPES,
} from "@/lib/constants";
import { user } from "./auth";

export const applicationStatus = pgEnum(
  "application_status",
  APPLICATION_STATUSES,
);
export const applicationSource = pgEnum(
  "application_source",
  APPLICATION_SOURCES,
);
export const interviewType = pgEnum("interview_type", INTERVIEW_TYPES);

const tz = { withTimezone: true } as const;
const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", tz).defaultNow().notNull();

export const application = pgTable(
  "application",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    company: text("company").notNull(),
    role: text("role").notNull(),
    status: applicationStatus("status").default("WISHLIST").notNull(),
    source: applicationSource("source").default("OTHER").notNull(),
    jobUrl: text("job_url"),
    appliedAt: timestamp("applied_at", tz),
    resumeVersion: text("resume_version"),
    nextActionAt: timestamp("next_action_at", tz),
    nextActionNote: text("next_action_note"),
    notes: text("notes"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", tz)
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [
    index("application_user_status_idx").on(t.userId, t.status),
    index("application_user_next_action_idx").on(t.userId, t.nextActionAt),
  ],
);

export const statusEvent = pgTable(
  "status_event",
  {
    id: id(),
    applicationId: text("application_id")
      .notNull()
      .references(() => application.id, { onDelete: "cascade" }),
    fromStatus: applicationStatus("from_status"),
    toStatus: applicationStatus("to_status").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("status_event_application_created_idx").on(
      t.applicationId,
      t.createdAt,
    ),
  ],
);

export const interview = pgTable(
  "interview",
  {
    id: id(),
    applicationId: text("application_id")
      .notNull()
      .references(() => application.id, { onDelete: "cascade" }),
    round: integer("round").notNull(),
    type: interviewType("type").default("OTHER").notNull(),
    scheduledAt: timestamp("scheduled_at", tz),
    notes: text("notes"),
    createdAt: createdAt(),
  },
  (t) => [index("interview_application_idx").on(t.applicationId)],
);

export const contact = pgTable(
  "contact",
  {
    id: id(),
    applicationId: text("application_id")
      .notNull()
      .references(() => application.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role"),
    email: text("email"),
    linkedin: text("linkedin"),
    createdAt: createdAt(),
  },
  (t) => [index("contact_application_idx").on(t.applicationId)],
);

export const applicationRelations = relations(application, ({ one, many }) => ({
  user: one(user, { fields: [application.userId], references: [user.id] }),
  statusEvents: many(statusEvent),
  interviews: many(interview),
  contacts: many(contact),
}));

export const statusEventRelations = relations(statusEvent, ({ one }) => ({
  application: one(application, {
    fields: [statusEvent.applicationId],
    references: [application.id],
  }),
}));

export const interviewRelations = relations(interview, ({ one }) => ({
  application: one(application, {
    fields: [interview.applicationId],
    references: [application.id],
  }),
}));

export const contactRelations = relations(contact, ({ one }) => ({
  application: one(application, {
    fields: [contact.applicationId],
    references: [application.id],
  }),
}));

export type Application = typeof application.$inferSelect;
export type NewApplication = typeof application.$inferInsert;
export type StatusEvent = typeof statusEvent.$inferSelect;
export type Interview = typeof interview.$inferSelect;
export type Contact = typeof contact.$inferSelect;
