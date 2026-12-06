CREATE TYPE "public"."application_source" AS ENUM('LINKEDIN', 'REFERRAL', 'CAREERS_PAGE', 'CAMPUS', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."application_status" AS ENUM('WISHLIST', 'APPLIED', 'ASSESSMENT', 'INTERVIEWING', 'OFFER', 'REJECTED', 'GHOSTED');--> statement-breakpoint
CREATE TYPE "public"."interview_type" AS ENUM('PHONE_SCREEN', 'TECHNICAL', 'BEHAVIORAL', 'HR', 'ONSITE', 'OTHER');--> statement-breakpoint
CREATE TABLE "application" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"company" text NOT NULL,
	"role" text NOT NULL,
	"status" "application_status" DEFAULT 'WISHLIST' NOT NULL,
	"source" "application_source" DEFAULT 'OTHER' NOT NULL,
	"job_url" text,
	"applied_at" timestamp with time zone,
	"resume_version" text,
	"next_action_at" timestamp with time zone,
	"next_action_note" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact" (
	"id" text PRIMARY KEY NOT NULL,
	"application_id" text NOT NULL,
	"name" text NOT NULL,
	"role" text,
	"email" text,
	"linkedin" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "interview" (
	"id" text PRIMARY KEY NOT NULL,
	"application_id" text NOT NULL,
	"round" integer NOT NULL,
	"type" "interview_type" DEFAULT 'OTHER' NOT NULL,
	"scheduled_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "status_event" (
	"id" text PRIMARY KEY NOT NULL,
	"application_id" text NOT NULL,
	"from_status" "application_status",
	"to_status" "application_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "application" ADD CONSTRAINT "application_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact" ADD CONSTRAINT "contact_application_id_application_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."application"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interview" ADD CONSTRAINT "interview_application_id_application_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."application"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "status_event" ADD CONSTRAINT "status_event_application_id_application_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."application"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "application_user_status_idx" ON "application" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "application_user_next_action_idx" ON "application" USING btree ("user_id","next_action_at");--> statement-breakpoint
CREATE INDEX "contact_application_idx" ON "contact" USING btree ("application_id");--> statement-breakpoint
CREATE INDEX "interview_application_idx" ON "interview" USING btree ("application_id");--> statement-breakpoint
CREATE INDEX "status_event_application_created_idx" ON "status_event" USING btree ("application_id","created_at");