import { z } from "zod";

export const feedbackPayloadSchema = z
	.object({
		queryId: z.string().trim().min(1, "queryId is required"),
		rating: z.number().int().min(1).max(5),
		comment: z.string().trim().min(1).max(1000)
	})
	.strict();

export type FeedbackPayload = z.infer<typeof feedbackPayloadSchema>;

export type FeedbackValidationResult =
	| { ok: true; data: FeedbackPayload }
	| { ok: false; issues: z.ZodIssue[] };

export function validateFeedbackPayload(payload: unknown): FeedbackValidationResult {
	const parsed = feedbackPayloadSchema.safeParse(payload);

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

