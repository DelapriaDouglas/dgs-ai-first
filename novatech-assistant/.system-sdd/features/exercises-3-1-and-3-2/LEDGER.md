# LEDGER — Decisions, Gaps, Blockers, Learnings

## Decisions (AD)

### AD-001: Structured Output Format
**Decision:** Usar JSON com schema Zod com 3 campos: `answer`, `source_document`, `confidence_score`.
**Rationale:** Reduz risco de campos faltantes, permite validação programática antes de checar conteúdo.
**Implication:** Prompt do modelo deve ser ajustado para responder em JSON (será feature de fase 4).
**Status:** APPROVED

### AD-002: Guardrails como Code (determinístico) + Prompt (probabilístico)
**Decision:** Guardrails críticos implementados em TypeScript, não apenas no prompt.
**Rationale:** Prompt é probabilístico e falha silenciosa. Código é garantido.
**Implication:** Dois guardrails selecionados para código (source_document, carga perigosa + devolução), outros ficam no prompt.
**Status:** APPROVED

### AD-003: Falha Segura = Mensagem Padrão
**Decision:** Quando guardrail rejeita resposta, retorna mensagem padrão pré-definida, não deixa passar nem expõe erro ao usuário.
**Rationale:** HITL: mensagem padrão dispara revisão humana ou escalação.
**Implication:** Logging robusto para identificar padrões de rejeição.
**Status:** APPROVED

## Gaps (GAP)

### GAP-001: Não há especificação de qual exatamente será a "mensagem padrão"
**Impact:** MEDIUM — precisa ser definida antes de implementar.
**Assigned:** Será clarificado em CLARIFY step.
**Resolution:** Resolvido no CLARIFY: fallback específico por guardrail (source_document sem fonte; carga perigosa com orientação para Gestão de Riscos).

### GAP-002: Não há especificação de que campos são obrigatórios em feedback_body
**Impact:** MEDIUM — o código review (Ex. 3.2) depende disto.
**Assigned:** Será clarificado em CLARIFY step.
**Resolution:** Resolvido no CLARIFY: schema Zod estrito (`.strict()`) com campos pré-definidos, rejeitando extras.

### GAP-003: Não há teste de validação de rejeições
**Impact:** HIGH — sensor deve validar que guardrail realmente bloqueia.
**Assigned:** Será parte de TASKS e EXEC.
**Resolution:** Resolvido em planejamento: testes VC-001 a VC-007 serão implementados em `tests/services/response-validator.spec.ts`.

## Blockers (B)

_none currently_

## Learnings (LRN)

_To be populated as we execute_
