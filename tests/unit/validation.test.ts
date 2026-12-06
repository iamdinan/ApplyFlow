import { describe, expect, it } from "vitest";
import {
  applicationSchema,
  changeStatusSchema,
  contactSchema,
  deleteAccountSchema,
  interviewSchema,
} from "@/lib/validation";

const base = {
  company: "  WSO2 ",
  role: "Software Engineering Intern",
  status: "WISHLIST",
  source: "OTHER",
  jobUrl: "",
  appliedAt: null,
  resumeVersion: "",
  nextActionAt: null,
  nextActionNote: "",
  notes: "",
};

function errorPaths(result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) {
  return result.error?.issues.map((i) => i.path.join(".")) ?? [];
}

describe("applicationSchema", () => {
  it("accepts a minimal application and normalises empty fields", () => {
    const parsed = applicationSchema.parse(base);
    expect(parsed.company).toBe("WSO2");
    expect(parsed.jobUrl).toBeNull();
    expect(parsed.resumeVersion).toBeNull();
    expect(parsed.notes).toBeNull();
  });

  it("requires company and role", () => {
    const result = applicationSchema.safeParse({ ...base, company: " ", role: "" });
    expect(errorPaths(result)).toEqual(expect.arrayContaining(["company", "role"]));
  });

  it("enforces length limits", () => {
    const result = applicationSchema.safeParse({
      ...base,
      company: "x".repeat(201),
      resumeVersion: "x".repeat(101),
      nextActionNote: "x".repeat(301),
      notes: "x".repeat(5001),
    });
    expect(errorPaths(result)).toEqual(
      expect.arrayContaining(["company", "resumeVersion", "nextActionNote", "notes"]),
    );
  });

  it("rejects invalid and non-http job URLs", () => {
    expect(applicationSchema.safeParse({ ...base, jobUrl: "not a url" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...base, jobUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...base, jobUrl: "https://wso2.com/careers" }).success).toBe(true);
  });

  it("rejects an applied date in the future", () => {
    const future = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const result = applicationSchema.safeParse({ ...base, appliedAt: future });
    expect(errorPaths(result)).toEqual(["appliedAt"]);
  });

  it("accepts date strings from the date picker", () => {
    const parsed = applicationSchema.parse({ ...base, appliedAt: "2026-12-01" });
    expect(parsed.appliedAt).toBeInstanceOf(Date);
  });

  it("requires a note when a next action date is set", () => {
    const result = applicationSchema.safeParse({ ...base, nextActionAt: "2026-12-10" });
    expect(errorPaths(result)).toEqual(["nextActionNote"]);
    expect(
      applicationSchema.safeParse({
        ...base,
        nextActionAt: "2026-12-10",
        nextActionNote: "Follow up with recruiter",
      }).success,
    ).toBe(true);
  });

  it("rejects unknown status and source values", () => {
    const result = applicationSchema.safeParse({ ...base, status: "HIRED", source: "X" });
    expect(errorPaths(result)).toEqual(expect.arrayContaining(["status", "source"]));
  });
});

describe("changeStatusSchema", () => {
  it("requires a UUID id and a known status", () => {
    expect(
      changeStatusSchema.safeParse({ applicationId: crypto.randomUUID(), status: "APPLIED" }).success,
    ).toBe(true);
    expect(changeStatusSchema.safeParse({ applicationId: "1", status: "APPLIED" }).success).toBe(false);
  });
});

describe("interviewSchema", () => {
  it("coerces round and bounds it", () => {
    expect(interviewSchema.parse({ round: "2", type: "TECHNICAL", scheduledAt: "", notes: "" }).round).toBe(2);
    expect(interviewSchema.safeParse({ round: 0, type: "HR", scheduledAt: null, notes: "" }).success).toBe(false);
  });

  it("normalises empty fields and accepts a Date for scheduledAt", () => {
    const empty = interviewSchema.parse({ round: 1, type: "OTHER", scheduledAt: "", notes: "  " });
    expect(empty.scheduledAt).toBeNull();
    expect(empty.notes).toBeNull();
    const at = new Date("2026-12-08T09:30:00Z");
    expect(interviewSchema.parse({ round: 1, type: "HR", scheduledAt: at, notes: "" }).scheduledAt).toEqual(at);
  });

  it("rejects fractional rounds and unknown types", () => {
    expect(interviewSchema.safeParse({ round: 1.5, type: "HR", scheduledAt: null, notes: "" }).success).toBe(false);
    expect(interviewSchema.safeParse({ round: 1, type: "LUNCH", scheduledAt: null, notes: "" }).success).toBe(false);
  });
});

describe("contactSchema", () => {
  it("validates email and LinkedIn URL when given", () => {
    expect(contactSchema.safeParse({ name: "Ann", role: "", email: "bad", linkedin: "" }).success).toBe(false);
    const parsed = contactSchema.parse({
      name: "Ann",
      role: "Recruiter",
      email: "ann@example.com",
      linkedin: "https://www.linkedin.com/in/ann",
    });
    expect(parsed.email).toBe("ann@example.com");
  });

  it("requires a name and turns empty optional fields into null", () => {
    expect(contactSchema.safeParse({ name: "  ", role: "", email: "", linkedin: "" }).success).toBe(false);
    const parsed = contactSchema.parse({ name: "Ann", role: "", email: "", linkedin: "" });
    expect(parsed).toEqual({ name: "Ann", role: null, email: null, linkedin: null });
  });
});

describe("deleteAccountSchema", () => {
  it("only accepts the exact confirmation word", () => {
    expect(deleteAccountSchema.safeParse({ confirm: "DELETE" }).success).toBe(true);
    expect(deleteAccountSchema.safeParse({ confirm: "delete" }).success).toBe(false);
    expect(deleteAccountSchema.safeParse({}).success).toBe(false);
  });
});
