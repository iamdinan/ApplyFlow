// Domain enums shared by the DB schema, Zod schemas and UI. Plain data only,
// so client components can import it without pulling in Drizzle.

export const APPLICATION_STATUSES = [
  "WISHLIST",
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEWING",
  "OFFER",
  "REJECTED",
  "GHOSTED",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return APPLICATION_STATUSES.some((s) => s === value);
}

export const APPLICATION_SOURCES = [
  "LINKEDIN",
  "REFERRAL",
  "CAREERS_PAGE",
  "CAMPUS",
  "OTHER",
] as const;
export type ApplicationSource = (typeof APPLICATION_SOURCES)[number];

export const INTERVIEW_TYPES = [
  "PHONE_SCREEN",
  "TECHNICAL",
  "BEHAVIORAL",
  "HR",
  "ONSITE",
  "OTHER",
] as const;
export type InterviewType = (typeof INTERVIEW_TYPES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  ASSESSMENT: "Assessment",
  INTERVIEWING: "Interviewing",
  OFFER: "Offer",
  REJECTED: "Rejected",
  GHOSTED: "Ghosted",
};

export const STATUS_COLORS: Record<ApplicationStatus, string> = {
  WISHLIST: "gray",
  APPLIED: "blue",
  ASSESSMENT: "cyan",
  INTERVIEWING: "brand",
  OFFER: "green",
  REJECTED: "red",
  GHOSTED: "orange",
};

export const SOURCE_LABELS: Record<ApplicationSource, string> = {
  LINKEDIN: "LinkedIn",
  REFERRAL: "Referral",
  CAREERS_PAGE: "Careers page",
  CAMPUS: "Campus",
  OTHER: "Other",
};

export const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  PHONE_SCREEN: "Phone screen",
  TECHNICAL: "Technical",
  BEHAVIORAL: "Behavioral",
  HR: "HR",
  ONSITE: "Onsite",
  OTHER: "Other",
};

// { value, label } lists for Mantine Select / SegmentedControl.
const toOptions = <T extends string>(values: readonly T[], labels: Record<T, string>) =>
  values.map((value) => ({ value, label: labels[value] }));

export const STATUS_OPTIONS = toOptions(APPLICATION_STATUSES, STATUS_LABELS);
export const SOURCE_OPTIONS = toOptions(APPLICATION_SOURCES, SOURCE_LABELS);
export const INTERVIEW_TYPE_OPTIONS = toOptions(INTERVIEW_TYPES, INTERVIEW_TYPE_LABELS);
