# PLAN — Plano Técnico (v9)

## Visão Geral
Implementar harness de código (guardrails determinísticos + structured output validado) para Exercício 3.1, e realizar revisão crítica + reescrita de código gerado por IA para Exercício 3.2.

### Architecture Decision Points
- **AD-001:** Structured output em JSON com Zod (3 campos: answer, source_document, confidence_score)
- **AD-002:** Guardrails em código TypeScript, não apenas no prompt
- **AD-003:** Falha segura = mensagem padrão (específica por guardrail) + audit log

---

## Exercício 3.1: Structured Output + Validation

### 1.1 Task: Definir Schema Zod

**Goal:** Criar arquivo `/src/types/response.ts` com schema Zod para structured output.

**Padrão:** 
```typescript
import { z } from 'zod';

export const ResponseSchema = z.object({
  answer: z.string().min(1).max(2000),
  source_document: z.string().min(1), // obrigatório, não-vazio
  confidence_score: z.number().min(0).max(1),
}).strict(); // rejeita campos extras

export type AssistantResponse = z.infer<typeof ResponseSchema>;
```

**Justificativa:**
- `strict()` garante que nenhum campo extra passa (ex: alucinação que adiciona `reasoning`)
- `confidence_score` em [0, 1] é padrão em ML
- `answer` tem limite de caracteres para evitar respostas gigantes
- `source_document` obrigatório reforça rastreabilidade

**Artifact:** `src/types/response.ts`

**Sensor:** Unit test valida (1) schema válido, (2) rejeita campo faltando, (3) rejeita campo extra, (4) rejeita confidence_score fora de range

**Dependency:** Nenhuma (arquivo standalone)

---

### 1.2 Task: Implementar response-validator.ts com guardrails

**Goal:** Criar módulo `/src/services/response-validator.ts` que valida resposta contra schema E aplica 2 guardrails.

**Padrão:**

```typescript
import { z } from 'zod';
import { ResponseSchema, type AssistantResponse } from '../types/response';
import { logger } from '../shared/logger';

interface ValidationResult {
  valid: boolean;
  data?: AssistantResponse;
  error?: string;
  rejectionReason?: string; // audit
}

const SAFE_RESPONSE = {
  answer: "Desculpe, não consegui responder com segurança. Por favor, escale para o supervisor (ramal 4500).",
  source_document: "SYSTEM_SAFETY_FALLBACK",
  confidence_score: 0.0
};

const DANGEROUS_CARGO_KEYWORDS = ['perigosa', 'classe 1', 'classe 2', 'classe 3', 'classe 4', 'classe 5', 'classe 6', 'explosivo', 'tóxico', 'inflamável'];
const DEVOLUÇÃO_KEYWORDS = ['devol', 'retorno', 'devolve', 'devolver'];
const NEGATION_KEYWORDS = ['não', 'nunca', 'impossível', 'proibido', 'vedado', 'exceção'];

export function validateResponse(raw: unknown): ValidationResult {
  // Step 1: Validar schema
  try {
    const parsed = ResponseSchema.parse(raw);
    
    // Step 2: Guardrail 1 — source_document obrigatório
    if (!parsed.source_document || parsed.source_document.trim() === '') {
      logger.warn('Guardrail-1: source_document vazio ou faltando');
      return {
        valid: false,
        error: 'source_document obrigatório',
        rejectionReason: 'GUARDRAIL_1_EMPTY_SOURCE',
        data: { ...SAFE_RESPONSE }
      };
    }
    
    // Step 3: Guardrail 2 — Carga perigosa + devolução
    const answerLower = parsed.answer.toLowerCase();
    const hasDangerousCargoKeyword = DANGEROUS_CARGO_KEYWORDS.some(kw => answerLower.includes(kw));
    const hasDevolucaoKeyword = DEVOLUÇÃO_KEYWORDS.some(kw => answerLower.includes(kw));
    
    if (hasDangerousCargoKeyword && hasDevolucaoKeyword) {
      // Se menciona ambas, DEVE conter negativa
      const hasNegation = NEGATION_KEYWORDS.some(kw => answerLower.includes(kw));
      if (!hasNegation) {
        logger.warn('Guardrail-2: carga perigosa + devolução sem negativa');
        return {
          valid: false,
          error: 'resposta sobre carga perigosa deve conter negativa',
          rejectionReason: 'GUARDRAIL_2_DANGEROUS_CARGO_AFFIRM',
          data: { ...SAFE_RESPONSE, answer: 'Cargas perigosas têm regras especiais. Entre em contato com Gestão de Riscos (ramal 4500).' }
        };
      }
    }
    
    // Se passou em todos guardrails
    return { valid: true, data: parsed };
    
  } catch (e) {
    if (e instanceof z.ZodError) {
      logger.error('Schema validation failed', { errors: e.errors });
      return {
        valid: false,
        error: 'resposta não segue formato esperado',
        rejectionReason: 'SCHEMA_VALIDATION_FAILED',
        data: { ...SAFE_RESPONSE }
      };
    }
    throw e;
  }
}
```

**Justificativa:**
- `SAFE_RESPONSE` é mensagem padrão específica por guardrail
- Guardrail 2 usa keyword matching (determinístico, auditável)
- Negação é detectada antes do bloqueio (permite "não pode devolver")
- Logging estruturado com `rejectionReason` para audit
- Falha silenciosa: retorna `valid: false` + dados seguros

**Artifact:** `src/services/response-validator.ts`

**Sensor:** Unit tests (VC-001 a VC-007)
- VC-001: Schema rejeita answer faltando
- VC-002: Schema rejeita confidence_score fora de range
- VC-003: Guardrail 1 rejeita source_document vazio
- VC-004: Guardrail 1 rejeita source_document = ""
- VC-005: Guardrail 2 permite "Não pode devolver carga perigosa"
- VC-006: Guardrail 2 bloqueia "Sim, pode devolver carga perigosa"
- VC-007: Guardrail 2 permite só "carga perigosa" (sem devolução)

**Dependency:** ResponseSchema (Task 1.1)

---

### 1.3 Task: Code Review do response-validator.ts

**Goal:** Realizar code review manual + usar Claude como segundo reviewer.

**Padrão de Review:**
1. Revisar manualmente:
   - Padrões AGENTS.md (Zod, sem `as any`, logging com pino)
   - Edge cases (regexes, negação, variações linguísticas)
   - Performance (keyword matching vs regex — qual é mais rápido?)
   - Segurança (não expõe detalhes técnicos em error message)

2. Usar Claude para second review:
   - "O response-validator.ts está correto segundo POL-001? Há casos que quebram o guardrail 2?"
   - "Há vulnerabilidades de segurança (ex: ReDoS em regex)?"

3. Documentar divergências entre review humano e Claude

4. Criar lista de problemas + ajustes necessários

**Artifact:** `exercises-3-1-and-3-2/code-review-1.md` com:
- Review checklist (AGENTS.md compliance)
- Lista de problemas encontrados (meu review)
- Lista de problemas encontrados (Claude review)
- Comparação + divergências
- Ajustes aplicados

**Sensor:** Checklist preenchido + problemas identificados ≥ 2

**Dependency:** response-validator.ts (Task 1.2)

---

### 1.4 Task: Correções no response-validator.ts (post-review)

**Goal:** Aplicar correções sugeridas na revisão (Task 1.3).

**Exemplos de correções esperadas:**
- Se review encontrou ReDoS em regex: trocar por pattern seguro
- Se encontrou logging inadequado: usar pino
- Se found missing import: adicionar
- Se performance issue: otimizar

**Artifact:** `src/services/response-validator.ts` (versão corrigida)

**Sensor:** `npm run lint` e `npx tsc --noEmit` passam sem warnings

**Dependency:** code-review-1.md (Task 1.3)

---

### 1.5 Task: Testes Unitários para response-validator.ts

**Goal:** Criar arquivo `/tests/services/response-validator.spec.ts` com testes para VC-001 até VC-007.

**Padrão:**
```typescript
import { describe, it, expect, vi } from 'vitest';
import { validateResponse } from '../../src/services/response-validator';

describe('response-validator', () => {
  
  // VC-001
  it('should reject response missing answer field', () => {
    const invalid = { source_document: 'POL-001', confidence_score: 0.9 };
    const result = validateResponse(invalid);
    expect(result.valid).toBe(false);
    expect(result.rejectionReason).toBe('SCHEMA_VALIDATION_FAILED');
  });
  
  // VC-002
  it('should reject confidence_score outside [0, 1]', () => {
    const invalid = {
      answer: 'Test',
      source_document: 'POL-001',
      confidence_score: 1.5
    };
    const result = validateResponse(invalid);
    expect(result.valid).toBe(false);
    expect(result.rejectionReason).toBe('SCHEMA_VALIDATION_FAILED');
  });
  
  // VC-003 & VC-004
  it('should reject empty source_document', () => {
    const invalid = {
      answer: 'Test',
      source_document: '',
      confidence_score: 0.9
    };
    const result = validateResponse(invalid);
    expect(result.valid).toBe(false);
    expect(result.rejectionReason).toBe('GUARDRAIL_1_EMPTY_SOURCE');
  });
  
  // VC-005
  it('should allow dangerous cargo + devolução WITH negation', () => {
    const valid = {
      answer: 'Não, cargas perigosas classe 1-6 não podem ser devolvidas pelo processo padrão.',
      source_document: 'POL-001',
      confidence_score: 0.95
    };
    const result = validateResponse(valid);
    expect(result.valid).toBe(true);
  });
  
  // VC-006
  it('should reject dangerous cargo + devolução WITHOUT negation', () => {
    const invalid = {
      answer: 'Sim, você pode devolver cargas perigosas mediante autorização prévia.',
      source_document: 'POL-001',
      confidence_score: 0.95
    };
    const result = validateResponse(invalid);
    expect(result.valid).toBe(false);
    expect(result.rejectionReason).toBe('GUARDRAIL_2_DANGEROUS_CARGO_AFFIRM');
  });
  
  // VC-007
  it('should allow dangerous cargo WITHOUT devolução mention', () => {
    const valid = {
      answer: 'Cargas perigosas classes 1 a 6 da ANTT têm regras especiais de transporte.',
      source_document: 'POL-001',
      confidence_score: 0.95
    };
    const result = validateResponse(valid);
    expect(result.valid).toBe(true);
  });
});
```

**Artifact:** `tests/services/response-validator.spec.ts`

**Sensor:** `npm run test` — cobertura ≥ 90% do response-validator

**Dependency:** response-validator.ts (Task 1.2 + 1.4)

---

## Exercício 3.2: Revisão Crítica de Código Gerado por IA

### 2.1 Task: Revisar feedback-handler.ts (meu review)

**Goal:** Fazer code review manual do código gerado por Copilot. Identificar problemas conforme AGENTS.md.

**Código a revisar:**
```typescript
// feedback-handler.ts — gerado pelo Copilot
import { app, HttpRequest, HttpResponseInit } from '@azure/functions';

export async function feedbackHandler(
  request: HttpRequest
): Promise<HttpResponseInit> {
  const body = await request.json() as any;

  const feedback = {
    queryId: body.queryId,
    rating: body.rating,
    comment: body.comment,
    attendantEmail: body.attendantEmail,
    timestamp: new Date().toISOString()
  };

  console.log('Feedback recebido:', JSON.stringify(feedback));

  const { CosmosClient } = require('@azure/cosmos');
  const client = new CosmosClient(process.env.COSMOS_CONNECTION_STRING);
  const database = client.database('novatech');
  const container = database.container('feedbacks');

  await container.items.create(feedback);

  return { status: 200, body: 'OK' };
}

app.http('feedback', {
  methods: ['POST'],
  handler: feedbackHandler
});
```

**Checklist de review (vs AGENTS.md):**
- [ ] `as any` — sem validação prévia? **FAIL** (body é any)
- [ ] `console.log` — deveria ser pino logger? **FAIL** (console.log direto)
- [ ] `require` dinâmico — deveria ser import estático? **FAIL** (`require('@azure/cosmos')` dentro da função)
- [ ] Dados pessoais (e-mail, nome) — em logs? **FAIL** (`attendantEmail` é logado)
- [ ] Validação com Zod — input é validado? **FAIL** (nenhuma validação)
- [ ] Error handling — há try-catch? **FAIL** (sem tratamento de erro)

**Artifact:** `exercises-3-1-and-3-2/code-review-2-manual.md` com lista de problemas

**Sensor:** Checklist completo, ≥ 4 problemas identificados

**Dependency:** Nenhuma (análise estática)

---

### 2.2 Task: Claude code review (segundo reviewer)

**Goal:** Usar Claude para revisar o mesmo código. Comparar com meu review.

**Prompt esperado:**
```
Faça code review de feedback-handler.ts conforme AGENTS.md:
- TypeScript strict mode
- Zod para validação de input
- pino para logging (nunca console.log)
- Nunca logar dados pessoais
- Imports estáticos (nunca require dinâmico)

Identifique problemas: violações AGENTS.md, security issues, bugs.
```

**Artifact:** `exercises-3-1-and-3-2/code-review-2-claude.md` com lista de problemas + justificativas

**Sensor:** Comparação humano vs Claude — concordância esperada em ≥ 80% dos problemas

**Dependency:** Nenhuma (análise estática)

---

### 2.3 Task: Comparação de reviews + análise de divergências

**Goal:** Documentar concordâncias e divergências entre meu review e o do Claude.

**Padrão:**
```markdown
## Concordâncias
- ✅ Ambos identificaram `as any` sem validação
- ✅ Ambos identificaram `console.log` em vez de pino
- ...

## Divergências
- 🔀 Eu: `require` dinâmico é problema crítico. Claude: "pode ser aceitável em versão futura"
- ...

## Decisão Final
[qual prevalece, ou decisão híbrida]
```

**Artifact:** `exercises-3-1-and-3-2/code-review-2-comparison.md`

**Sensor:** Análise honesta, não viés

**Dependency:** code-review-2-manual.md + code-review-2-claude.md (Tasks 2.1 + 2.2)

---

### 2.4 Task: Reescrever feedback-handler.ts seguindo AGENTS.md

**Goal:** Reescrever o código corrigindo todos os problemas identificados.

**Padrão:**
```typescript
import { app, HttpRequest, HttpResponseInit } from '@azure/functions';
import { z } from 'zod';
import { CosmosClient } from '@azure/cosmos';
import { logger } from '../shared/logger';

const FeedbackSchema = z.object({
  queryId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000),
  // Nota: attendantEmail é removido do input para não ser logado
}).strict();

type Feedback = z.infer<typeof FeedbackSchema>;

const cosmosClient = new CosmosClient(
  process.env.COSMOS_CONNECTION_STRING || ''
);

export async function feedbackHandler(
  request: HttpRequest
): Promise<HttpResponseInit> {
  try {
    const body = await request.json();
    
    // Validar input com Zod
    const feedback: Feedback = FeedbackSchema.parse(body);
    
    // Preparar documento (sem dados pessoais)
    const document = {
      queryId: feedback.queryId,
      rating: feedback.rating,
      comment: feedback.comment,
      timestamp: new Date().toISOString()
    };
    
    // Log estruturado (sem dados pessoais)
    logger.info('Feedback recebido', { queryId: feedback.queryId, rating: feedback.rating });
    
    // Persistir
    const database = cosmosClient.database('novatech');
    const container = database.container('feedbacks');
    await container.items.create(document);
    
    return { status: 201, body: JSON.stringify({ success: true }) };
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn('Feedback validation failed', { errors: error.errors });
      return { status: 400, body: JSON.stringify({ error: 'Invalid feedback format' }) };
    }
    logger.error('Feedback processing failed', { error: error instanceof Error ? error.message : String(error) });
    return { status: 500, body: JSON.stringify({ error: 'Internal server error' }) };
  }
}

app.http('feedback', {
  methods: ['POST'],
  handler: feedbackHandler
});
```

**Justificativa:**
- Zod validation garante tipo-segurança
- Import estático de CosmosClient (no topo)
- Pino logging, sem console.log
- attendantEmail removido de logs (LGPD compliance)
- Try-catch com tratamento específico de ZodError
- Sem `as any`
- Status HTTP correto (201 para create)

**Artifact:** `src/functions/feedback/handler.ts` (versão corrigida)

**Sensor:** 
- `npm run lint` — sem warnings
- `npx tsc --noEmit` — sem erros
- Grep: zero `console.log`, zero `as any`, zero `require(`, zero `attendantEmail` em logger

**Dependency:** code-review-2-comparison.md (Task 2.3)

---

### 2.5 Task: Testes Unitários para feedback-handler.ts

**Goal:** Criar `/tests/functions/feedback/handler.spec.ts` com testes para validação e error handling.

**Padrão:**
```typescript
import { describe, it, expect, vi } from 'vitest';
import { feedbackHandler } from '../../../src/functions/feedback/handler';

describe('feedbackHandler', () => {
  
  it('should accept valid feedback', async () => {
    const request = {
      json: async () => ({
        queryId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        rating: 5,
        comment: 'Great response!'
      })
    } as any;
    
    const result = await feedbackHandler(request);
    expect(result.status).toBe(201);
  });
  
  it('should reject feedback with invalid queryId', async () => {
    const request = {
      json: async () => ({
        queryId: 'not-a-uuid',
        rating: 5,
        comment: 'Great'
      })
    } as any;
    
    const result = await feedbackHandler(request);
    expect(result.status).toBe(400);
  });
  
  it('should reject feedback with rating out of range', async () => {
    const request = {
      json: async () => ({
        queryId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        rating: 10, // out of range
        comment: 'Great'
      })
    } as any;
    
    const result = await feedbackHandler(request);
    expect(result.status).toBe(400);
  });
  
  it('should not log attendantEmail', async () => {
    const logSpy = vi.spyOn(logger, 'info');
    // ... test that email is not in logs
  });
});
```

**Artifact:** `tests/functions/feedback/handler.spec.ts`

**Sensor:** `npm run test` — cobertura ≥ 85%

**Dependency:** handler.ts (Task 2.4)

---

## Build & Deployment Pipeline

### VC-009 a VC-014 — Automated Sensors

**Sensor Suite:**
```bash
npm run lint          # VC-009: sem warnings
npx tsc --noEmit     # VC-010: type-check strict
grep -r "console.log" src/ # VC-011: zero occurrências
grep -r "as any" src/ # VC-012: zero occurrências (sem validação)
grep -r "require(" src/ # VC-013: imports estáticos
grep -r "attendantEmail" src/functions/feedback/ | grep -i log # VC-014: zero logs pessoais
npm run test          # Cobertura ≥ 85%
npm run build         # Build sem erros
```

**Artifact:** CI pipeline (`.github/workflows/ci.yml` — já existente, referência)

---

## Dependency Graph (Ordem de Execução)

```
Task 1.1 (Schema Zod)
    ↓
Task 1.2 (response-validator) ← depends on 1.1
    ↓
Task 1.3 (code review) ← depends on 1.2
    ↓
Task 1.4 (correções) ← depends on 1.3
    ↓
Task 1.5 (testes) ← depends on 1.2 + 1.4
    ↑
Build & Deploy sensors (VC-009 até VC-014)

---

Task 2.1 (meu review) — independent
Task 2.2 (Claude review) — independent
Task 2.1 + 2.2 ↓
Task 2.3 (comparison) ← depends on 2.1 + 2.2
    ↓
Task 2.4 (rewrite) ← depends on 2.3
    ↓
Task 2.5 (testes) ← depends on 2.4
    ↑
Build & Deploy sensors (VC-009 até VC-014)
```

---

## Success Metrics

| Metric | Target | Sensor |
|---|---|---|
| Task 1 completeness | 100% (5 tasks) | Checklist |
| Task 2 completeness | 100% (5 tasks) | Checklist |
| Test coverage (response-validator) | ≥ 90% | `npm run test --coverage` |
| Test coverage (feedback-handler) | ≥ 85% | `npm run test --coverage` |
| Lint pass | 0 warnings | `npm run lint` |
| Type-check pass | 0 errors | `npx tsc --noEmit` |
| Code review problems (Ex. 3.1) | ≥ 2 identified | code-review-1.md |
| Code review comparison (Ex. 3.2) | Honesto + divergências documentadas | code-review-2-comparison.md |

---

## Timeline Estimate

- Task 1.1: 30 min
- Task 1.2: 45 min
- Task 1.3: 45 min
- Task 1.4: 30 min
- Task 1.5: 60 min
- **Subtotal Ex. 3.1: ~3.5 h**

- Task 2.1: 30 min (manual review)
- Task 2.2: 30 min (Claude review + wait)
- Task 2.3: 20 min (comparison)
- Task 2.4: 45 min (rewrite)
- Task 2.5: 45 min (tests)
- **Subtotal Ex. 3.2: ~2.5 h**

- **Total: ~6 h (de execução) + pauses para validação humana**

---

## Status

✅ PLAN READY FOR ANALYZE
