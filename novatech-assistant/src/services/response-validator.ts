import { z } from "zod";
import { logger } from "../shared/logger";
import {
	structuredResponseSchema,
	type StructuredResponse
} from "../types/response";

export type ValidationRejectionReason =
	| "SCHEMA_VALIDATION_FAILED"
	| "GUARDRAIL_1_MISSING_SOURCE"
	| "GUARDRAIL_2_DANGEROUS_CARGO_AFFIRM";

export type AuditMode = "buffer" | "sync";

export interface ResponseValidatorConfig {
	dangerousCargoTerms: readonly string[];
	devolucaoTerms: readonly string[];
	negationTerms: readonly string[];
	auditMode: AuditMode;
	auditBufferLimit: number;
}

export interface AuditEvent {
	reason: ValidationRejectionReason;
	message: string;
	timestamp: string;
}

export type ResponseValidationResult =
	| { ok: true; data: StructuredResponse }
	| {
			ok: false;
			data: StructuredResponse;
			rejectionReason: ValidationRejectionReason;
			issues?: z.ZodIssue[];
		};

const SOURCE_FALLBACK_MESSAGE =
	"Desculpe, nao tenho a fonte desta resposta. Escale para o supervisor.";
const DANGEROUS_CARGO_FALLBACK_MESSAGE =
	"Cargas perigosas tem regras especiais. Entre em contato com Gestao de Riscos (ramal 4500).";
const GENERIC_FALLBACK_MESSAGE =
	"Desculpe, nao consegui responder com seguranca. Escale para o supervisor.";

const FALLBACK_SOURCE = "SYSTEM_GUARDRAIL";

const DEFAULT_DANGEROUS_CARGO_TERMS = [
	"carga perigosa",
	"perigosa",
	"classe 1",
	"classe 2",
	"classe 3",
	"classe 4",
	"classe 5",
	"classe 6",
	"explosivo",
	"inflamavel",
	"toxico"
] as const;

const DEFAULT_DEVOLUCAO_TERMS = ["devol", "retorno", "devolve", "devolver"] as const;

const DEFAULT_NEGATION_TERMS = [
	"nao",
	"nunca",
	"impossivel",
	"proibido",
	"vedado",
	"nao pode",
	"nao permitido"
] as const;

const DEFAULT_CONFIG: ResponseValidatorConfig = {
	dangerousCargoTerms: DEFAULT_DANGEROUS_CARGO_TERMS,
	devolucaoTerms: DEFAULT_DEVOLUCAO_TERMS,
	negationTerms: DEFAULT_NEGATION_TERMS,
	auditMode: "buffer",
	auditBufferLimit: 100
};

const auditBuffer: AuditEvent[] = [];

function normalizeText(value: string): string {
	return value
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.trim();
}

function includesAny(text: string, terms: readonly string[]): boolean {
	return terms.some((term) => text.includes(normalizeText(term)));
}

function buildFallback(message: string): StructuredResponse {
	return {
		answer: message,
		source_document: FALLBACK_SOURCE,
		confidence_score: 0
	};
}

function flushAuditBuffer(): void {
	if (auditBuffer.length === 0) {
		return;
	}

	logger.warn("response-validator buffer flush", {
		count: auditBuffer.length,
		events: [...auditBuffer]
	});

	auditBuffer.length = 0;
}

function logAudit(event: AuditEvent, config: ResponseValidatorConfig): void {
	if (config.auditMode === "sync") {
		logger.warn("response-validator rejection", { ...event });
		return;
	}

	auditBuffer.push(event);

	if (auditBuffer.length >= config.auditBufferLimit) {
		flushAuditBuffer();
	}
}

function buildEvent(
	reason: ValidationRejectionReason,
	message: string
): AuditEvent {
	return {
		reason,
		message,
		timestamp: new Date().toISOString()
	};
}

function hasSourceDocumentIssue(issues: z.ZodIssue[]): boolean {
	return issues.some((issue) => issue.path.includes("source_document"));
}

export function getDefaultResponseValidatorConfig(): ResponseValidatorConfig {
	return {
		...DEFAULT_CONFIG,
		dangerousCargoTerms: [...DEFAULT_CONFIG.dangerousCargoTerms],
		devolucaoTerms: [...DEFAULT_CONFIG.devolucaoTerms],
		negationTerms: [...DEFAULT_CONFIG.negationTerms]
	};
}

export function getAuditBufferSnapshot(): AuditEvent[] {
	return [...auditBuffer];
}

export function clearAuditBuffer(): void {
	auditBuffer.length = 0;
}

export function validateAssistantResponse(
	payload: unknown,
	config: Partial<ResponseValidatorConfig> = {}
): ResponseValidationResult {
	const mergedConfig: ResponseValidatorConfig = {
		...DEFAULT_CONFIG,
		...config,
		dangerousCargoTerms: config.dangerousCargoTerms ?? DEFAULT_DANGEROUS_CARGO_TERMS,
		devolucaoTerms: config.devolucaoTerms ?? DEFAULT_DEVOLUCAO_TERMS,
		negationTerms: config.negationTerms ?? DEFAULT_NEGATION_TERMS
	};

	const parsed = structuredResponseSchema.safeParse(payload);

	if (!parsed.success) {
		const reason: ValidationRejectionReason = hasSourceDocumentIssue(
			parsed.error.issues
		)
			? "GUARDRAIL_1_MISSING_SOURCE"
			: "SCHEMA_VALIDATION_FAILED";

		const fallbackMessage =
			reason === "GUARDRAIL_1_MISSING_SOURCE"
				? SOURCE_FALLBACK_MESSAGE
				: GENERIC_FALLBACK_MESSAGE;

		logAudit(buildEvent(reason, "invalid structured output"), mergedConfig);

		return {
			ok: false,
			rejectionReason: reason,
			data: buildFallback(fallbackMessage),
			issues: parsed.error.issues
		};
	}

	const response = parsed.data;
	const normalizedAnswer = normalizeText(response.answer);

	const mentionsDangerousCargo = includesAny(
		normalizedAnswer,
		mergedConfig.dangerousCargoTerms
	);
	const mentionsDevolucao = includesAny(normalizedAnswer, mergedConfig.devolucaoTerms);
	const hasNegation = includesAny(normalizedAnswer, mergedConfig.negationTerms);

	if (mentionsDangerousCargo && mentionsDevolucao && !hasNegation) {
		const reason: ValidationRejectionReason =
			"GUARDRAIL_2_DANGEROUS_CARGO_AFFIRM";

		logAudit(buildEvent(reason, "dangerous cargo return answer without negation"), mergedConfig);

		return {
			ok: false,
			rejectionReason: reason,
			data: buildFallback(DANGEROUS_CARGO_FALLBACK_MESSAGE)
		};
	}

	return {
		ok: true,
		data: response
	};
}

