import { z } from "zod";
export const messageKinds = [
  "contact",
  "feedback",
  "project",
  "meeting",
] as const;
export const feedbackCategories = [
  "General feedback",
  "Suggestion",
  "Report a problem",
] as const;
export const projectTypes = [
  "Website",
  "Web application",
  "Portfolio",
  "Cloud / infrastructure",
  "Automation",
  "Other",
] as const;
export const budgets = [
  "Not decided",
  "Under ₹10,000",
  "₹10,000–₹25,000",
  "₹25,000–₹50,000",
  "₹50,000+",
  "Prefer to discuss",
] as const;
export const timelines = [
  "Flexible",
  "Within a month",
  "1–3 months",
  "3+ months",
] as const;
export function validTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
export function validFutureWallTime(
  value: string,
  timeZone: string,
  now = new Date(),
) {
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ||
    !validTimeZone(timeZone)
  )
    return false;
  const date = new Date(value + ":00Z");
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 16) !== value
  )
    return false;
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (key: string) => parts.find((p) => p.type === key)?.value;
  const localNow = `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
  return value > localNow && date.getTime() < now.getTime() + 180 * 86400000;
}
export const visitorSchema = z
  .strictObject({
    kind: z.enum(messageKinds).default("contact"),
    name: z.string().trim().max(100).default(""),
    email: z.union([z.email().max(254), z.literal("")]).default(""),
    subject: z.string().trim().min(3, "Please add a short subject.").max(160),
    message: z
      .string()
      .trim()
      .min(20, "Please tell me a little more (at least 20 characters).")
      .max(5000),
    category: z.enum(feedbackCategories).optional(),
    projectType: z.enum(projectTypes).optional(),
    budget: z.enum(budgets).optional(),
    timeline: z.enum(timelines).optional(),
    preferredTime: z.string().max(16).optional(),
    timeZone: z.string().max(80).optional(),
    website: z.string().max(200).default(""),
    token: z.string().max(4096).default(""),
  })
  .superRefine((data, ctx) => {
    if (data.kind !== "feedback") {
      if (data.name.length < 2)
        ctx.addIssue({
          code: "custom",
          path: ["name"],
          message: "Please enter your name (at least 2 characters).",
        });
      if (!data.email)
        ctx.addIssue({
          code: "custom",
          path: ["email"],
          message: "Please enter your email address.",
        });
    }
    if (data.kind === "feedback" && !data.category)
      ctx.addIssue({
        code: "custom",
        path: ["category"],
        message: "Choose a feedback category.",
      });
    if (data.kind === "project")
      for (const key of ["projectType", "budget", "timeline"] as const)
        if (!data[key])
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: "Choose an option.",
          });
    if (
      data.kind === "meeting" &&
      !validFutureWallTime(data.preferredTime || "", data.timeZone || "")
    )
      ctx.addIssue({
        code: "custom",
        path: ["preferredTime"],
        message:
          "Choose a valid future date and time within the next six months, with a valid time zone.",
      });
    const permitted: Record<string, string[]> = {
      contact: [],
      feedback: ["category"],
      project: ["projectType", "budget", "timeline"],
      meeting: ["preferredTime", "timeZone"],
    };
    for (const key of [
      "category",
      "projectType",
      "budget",
      "timeline",
      "preferredTime",
      "timeZone",
    ] as const)
      if (data[key] && !permitted[data.kind].includes(key))
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: "This field does not apply to this message type.",
        });
  });
