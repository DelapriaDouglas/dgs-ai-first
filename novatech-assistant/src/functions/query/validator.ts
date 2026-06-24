import { z } from "zod";

export const queryRequestSchema = z.object({
  question: z.string().trim().min(1, "question is required")
});

export type QueryRequestPayload = z.infer<typeof queryRequestSchema>;

export type QueryValidationResult =
  | { ok: true; data: QueryRequestPayload }
  | { ok: false; issues: z.ZodIssue[] };

export function validateQueryPayload(payload: unknown): QueryValidationResult {
  const parsed = queryRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues
    };
  }

  return {
    ok: true,
    data: parsed.data
  };
}