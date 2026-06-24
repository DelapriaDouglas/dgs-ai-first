# TASKS — Index

## Exercício 3.1: Structured Output + Validation (5 tarefas)

### Task 1.1: Definir Schema Zod para Structured Output
- **Goal:** Criar `src/types/response.ts` com schema Zod para resposta estruturada
- **Entrada:** requirements.md (REQ-001)
- **Saída:** `src/types/response.ts`
- **Sensores:** Unit test (VC-001, VC-002)
- **Status:** ✅ DONE
- **Duration est:** 30 min

### Task 1.2: Implementar response-validator.ts com Guardrails
- **Goal:** Criar módulo `/src/services/response-validator.ts` com 2 guardrails determinísticos
- **Entrada:** Task 1.1 (schema), requirements.md (REQ-002, REQ-003)
- **Saída:** `src/services/response-validator.ts` (versão 1)
- **Sensores:** Unit test (VC-003 a VC-007)
- **Status:** ✅ DONE
- **Duration est:** 45 min

### Task 1.3: Code Review de response-validator.ts
- **Goal:** Revisar código manualmente + usar Claude como segundo reviewer
- **Entrada:** Task 1.2 (código)
- **Saída:** `exercises-3-1-and-3-2/code-review-1.md` (meu review + Claude + comparação)
- **Sensores:** Manual checklist (VC-008)
- **Status:** ✅ DONE
- **Duration est:** 45 min

### Task 1.4: Aplicar Correções no response-validator.ts
- **Goal:** Reescrever código conforme feedback de Task 1.3
- **Entrada:** code-review-1.md (problemas)
- **Saída:** `src/services/response-validator.ts` (versão 2)
- **Sensores:** `npm run lint`, `npx tsc --noEmit` (VC-009, VC-010)
- **Status:** ✅ DONE
- **Duration est:** 30 min

### Task 1.5: Testes Unitários para response-validator.ts
- **Goal:** Criar testes para todos VCs (VC-001 a VC-007)
- **Entrada:** Task 1.4 (código final)
- **Saída:** `tests/services/response-validator.spec.ts`
- **Sensores:** `npm run test --coverage` ≥90% (VC-001 a VC-007)
- **Status:** ✅ DONE
- **Duration est:** 60 min

---

## Exercício 3.2: Revisão Crítica de Código Gerado por IA (5 tarefas)

### Task 2.1: Code Review Manual de feedback-handler.ts
- **Goal:** Revisar manualmente o código gerado por Copilot. Identificar ≥4 problemas vs AGENTS.md
- **Entrada:** Código simulado (fornecido no exercício)
- **Saída:** `exercises-3-1-and-3-2/code-review-2-manual.md` (lista de problemas)
- **Sensores:** Checklist manual (VC-008)
- **Status:** ✅ DONE
- **Duration est:** 30 min

### Task 2.2: Code Review Claude de feedback-handler.ts
- **Goal:** Usar Claude para revisar o mesmo código. Comparar com Task 2.1
- **Entrada:** Código simulado (fornecido no exercício)
- **Saída:** `exercises-3-1-and-3-2/code-review-2-claude.md` (lista de problemas + justificativas)
- **Sensores:** Análise de Claude (VC-008)
- **Status:** ✅ DONE
- **Duration est:** 30 min
- **Nota:** 2.1 e 2.2 podem ser feitas em paralelo

### Task 2.3: Comparação de Reviews + Análise de Divergências
- **Goal:** Documentar concordâncias, divergências, e decisão final sobre problemas
- **Entrada:** code-review-2-manual.md + code-review-2-claude.md (Tasks 2.1 + 2.2)
- **Saída:** `exercises-3-1-and-3-2/code-review-2-comparison.md` (análise honesta)
- **Sensores:** Manual (VC-008)
- **Status:** ✅ DONE
- **Duration est:** 20 min

### Task 2.4: Reescrever feedback-handler.ts Seguindo AGENTS.md
- **Goal:** Reescrever o código corrigindo todos os problemas identificados. Sem `as any`, sem `console.log`, imports estáticos, Zod validation, pino logging.
- **Entrada:** code-review-2-comparison.md (problemas finais)
- **Saída:** `src/functions/feedback/handler.ts` (versão corrigida)
- **Sensores:** `npm run lint`, `npx tsc --noEmit`, grep (VC-009 a VC-014)
- **Status:** ✅ DONE
- **Duration est:** 45 min

### Task 2.5: Testes Unitários para feedback-handler.ts
- **Goal:** Criar testes para validação de input e error handling. Cobertura ≥85%
- **Entrada:** Task 2.4 (código final)
- **Saída:** `tests/functions/feedback/handler.spec.ts`
- **Sensores:** `npm run test --coverage` ≥85%
- **Status:** ✅ DONE
- **Duration est:** 45 min

---

## Shared Sensors (Ex. 3.1 + 3.2)

Sensores que validam ambos exercícios:
- ✅ `npm run lint` (VC-009) — Ex. 3.1 + 3.2
- ✅ `npx tsc --noEmit` (VC-010) — Ex. 3.1 + 3.2
- ✅ `grep console.log` (VC-011) — Ex. 3.1 + 3.2
- ✅ `grep "as any"` (VC-012) — Ex. 3.1 + 3.2
- ✅ `grep require` (VC-013) — Ex. 3.1 + 3.2
- ✅ `grep attendantEmail` (VC-014) — Ex. 3.2

---

## Ordem de Execução Recomendada

**Sequencial (Task 1):**
1.1 → 1.2 → 1.3 → 1.4 → 1.5

**Paralelo (Task 2.1 + 2.2), depois sequencial (2.3 → 2.4 → 2.5):**
```
2.1 ─┐
     ├→ 2.3 → 2.4 → 2.5
2.2 ─┘
```

**Sensores compartilhados ao final (ambos 1 e 2):**
Após 1.5 + 2.5, rodar suite completa de lint/tsc/grep/test.

---

## Total Estimate
- Ex. 3.1: 210 min (~3.5 h)
- Ex. 3.2: 150 min (~2.5 h)
- **Total: ~360 min (~6 h) de execução**

+ pauses for validation (humano aprova spec/plan/tasks antes de executar)

---

## Status

✅ TASKS EXECUTED
