import { z } from "zod";

const nullableIsoDate = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => (value ? new Date(value) : null));

export const taskSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(10000),
    capacity: z
      .union([z.literal("").transform(() => null), z.coerce.number().int().positive()])
      .optional()
      .nullable(),
    startsAt: nullableIsoDate,
    endsAt: nullableIsoDate,
  })
  .superRefine((value, context) => {
    if (value.startsAt && value.endsAt && value.startsAt >= value.endsAt) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "Deadline must be after the start date.",
      });
    }
  });
