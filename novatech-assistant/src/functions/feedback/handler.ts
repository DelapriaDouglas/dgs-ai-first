import { logger } from "../../shared/logger";
import {
	validateFeedbackPayload,
	type FeedbackPayload
} from "./validator";

export interface FeedbackHttpRequest {
	method: string;
	body?: unknown;
}

export interface FeedbackHttpResponse {
	status: number;
	body: {
		code: string;
		message: string;
		details?: unknown;
	};
}

interface FeedbackRecord extends FeedbackPayload {
	timestamp: string;
}

const feedbackStore: FeedbackRecord[] = [];

export function __resetFeedbackStore(): void {
	feedbackStore.length = 0;
}

export function getFeedbackStoreSnapshot(): FeedbackRecord[] {
	return [...feedbackStore];
}

export async function feedbackHandler(
	request: FeedbackHttpRequest
): Promise<FeedbackHttpResponse> {
	if (request.method.toUpperCase() !== "POST") {
		return {
			status: 405,
			body: {
				code: "METHOD_NOT_ALLOWED",
				message: "Only POST is allowed on /api/feedback"
			}
		};
	}

	const validation = validateFeedbackPayload(request.body);

	if (!validation.ok) {
		logger.warn("Feedback payload invalid", {
			issues: validation.issues
		});

		return {
			status: 400,
			body: {
				code: "INVALID_REQUEST",
				message: "Invalid feedback payload",
				details: validation.issues
			}
		};
	}

	try {
		const record: FeedbackRecord = {
			...validation.data,
			timestamp: new Date().toISOString()
		};

		feedbackStore.push(record);

		logger.info("Feedback received", {
			queryId: record.queryId,
			rating: record.rating,
			timestamp: record.timestamp
		});

		return {
			status: 201,
			body: {
				code: "FEEDBACK_RECORDED",
				message: "Feedback stored successfully"
			}
		};
	} catch (error) {
		logger.error("Feedback persistence failed", {
			error: error instanceof Error ? error.message : "unknown_error"
		});

		return {
			status: 500,
			body: {
				code: "INTERNAL_ERROR",
				message: "Unable to process feedback"
			}
		};
	}
}

