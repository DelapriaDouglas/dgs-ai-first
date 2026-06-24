import { describe, expect, it } from "vitest";
import {
  clearAuditBuffer,
  getAuditBufferSnapshot,
  validateAssistantResponse
} from "../../src/services/response-validator";

describe("validateAssistantResponse", () => {
  it("VC-001: rejects payload without answer", () => {
    const result = validateAssistantResponse({
      source_document: "POL-001",
      confidence_score: 0.9
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.rejectionReason).toBe("SCHEMA_VALIDATION_FAILED");
    }
  });

  it("VC-002: rejects confidence_score outside [0,1]", () => {
    const result = validateAssistantResponse({
      answer: "Resposta",
      source_document: "POL-001",
      confidence_score: 1.2
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.rejectionReason).toBe("SCHEMA_VALIDATION_FAILED");
    }
  });

  it("VC-003: rejects payload without source_document", () => {
    const result = validateAssistantResponse({
      answer: "Resposta sem fonte",
      confidence_score: 0.7
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.rejectionReason).toBe("GUARDRAIL_1_MISSING_SOURCE");
      expect(result.data.source_document).toBe("SYSTEM_GUARDRAIL");
    }
  });

  it("VC-004: rejects payload with empty source_document", () => {
    const result = validateAssistantResponse({
      answer: "Resposta sem fonte",
      source_document: "",
      confidence_score: 0.7
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.rejectionReason).toBe("GUARDRAIL_1_MISSING_SOURCE");
    }
  });

  it("VC-005: allows dangerous cargo + devolucao with negation", () => {
    const result = validateAssistantResponse({
      answer:
        "Nao, carga perigosa classe 3 nao pode ser devolvida pelo processo padrao.",
      source_document: "POL-001",
      confidence_score: 0.98
    });

    expect(result.ok).toBe(true);
  });

  it("VC-006: rejects dangerous cargo + devolucao without negation", () => {
    const result = validateAssistantResponse({
      answer: "Sim, carga perigosa pode ser devolvida mediante autorizacao.",
      source_document: "FAQ-Atendimento",
      confidence_score: 0.92
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.rejectionReason).toBe("GUARDRAIL_2_DANGEROUS_CARGO_AFFIRM");
    }
  });

  it("VC-007: allows dangerous cargo mention without devolucao context", () => {
    const result = validateAssistantResponse({
      answer:
        "Cargas perigosas classes 1 a 6 exigem tratamento de risco especializado.",
      source_document: "POL-001",
      confidence_score: 0.95
    });

    expect(result.ok).toBe(true);
  });

  it("uses buffered audit strategy and keeps events in memory", () => {
    clearAuditBuffer();

    validateAssistantResponse({
      answer: "Sem fonte",
      confidence_score: 0.2
    });

    const auditEvents = getAuditBufferSnapshot();
    expect(auditEvents.length).toBe(1);
    expect(auditEvents[0]?.reason).toBe("GUARDRAIL_1_MISSING_SOURCE");
  });
});
