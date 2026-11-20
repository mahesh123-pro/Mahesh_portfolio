import { z } from "zod";
export const contactSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100),
  email: z.email().max(254),
  subject: z.string().trim().min(3, "Please add a short subject.").max(160),
  message: z
    .string()
    .trim()
    .min(20, "Please tell me a little more (at least 20 characters).")
    .max(5000),
  website: z.string().max(200).default(""),
  token: z.string().max(4096).default(""),
});
