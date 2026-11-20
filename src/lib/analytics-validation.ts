import { z } from "zod";
export const analyticsSchema = z.strictObject({
  path: z
    .string()
    .max(140)
    .regex(
      /^\/(?:$|(?:projects|pages|writing)\/[a-z0-9]+(?:-[a-z0-9]+)*$|(?:feedback|start-project|meet|privacy|compare|saved|overview|activity|client-work|personal-projects|architecture)$)/,
    ),
  event: z.enum([
    "pageview",
    "project_open",
    "contact_open",
    "resume_download",
    "booking_open",
    "enquiry_open",
    "feedback_open",
  ]),
});
export { telemetryAllowed } from "./telemetry-preference";
