import { z } from "zod";

export const submissionSchema = z.object({
  textEvidence: z.string().trim().max(10000).optional().nullable(),
});

export const attachmentSchema = z.object({
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  byteSize: z.number().int().min(1).max(10485760),
  fileName: z.string().trim().min(1).max(255).optional(),
});
