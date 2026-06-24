import { z } from "zod";

export const structuredResponseSchema = z
  .object({
    answer: z.string().trim().min(1).max(2000),
    source_document: z.string().trim().min(1),
    confidence_score: z.number().min(0).max(1)
  })
  .strict();

export type StructuredResponse = z.infer<typeof structuredResponseSchema>;
