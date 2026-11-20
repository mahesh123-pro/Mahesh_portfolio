import { z } from "zod";
export const inboxUpdate = z
  .strictObject({
    id: z.string().regex(/^[a-f\d]{24}$/i),
    status: z.enum(["new", "read", "replied", "archived"]).optional(),
    notes: z.string().max(4000).optional(),
    followUpAt: z.union([z.iso.datetime(), z.literal("")]).optional(),
  })
  .refine(
    (value) =>
      value.status !== undefined ||
      value.notes !== undefined ||
      value.followUpAt !== undefined,
    "No changes provided",
  );
