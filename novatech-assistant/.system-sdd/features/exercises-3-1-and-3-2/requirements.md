# Requirements — Exercises 3.1 e 3.2 (Desenvolvedor)

## 1. OUTCOMES (REQ-XX) — Resultados Observáveis e Mensuráveis

### REQ-001: Respostas do assistente validam contra schema JSON
**Outcome:** 100% das respostas do assistente que chegam ao atendente foram validadas contra schema Zod com 3 campos (answer, source_document, confidence_score). Respostas inválidas são bloqueadas antes de chegar ao atendente.
**Metric:** Taxa de rejeição por schema = contagem de respostas bloqueadas / total de respostas geradas. Targets por guardrail: source_document < 3%; carga perigosa/devolução < 1%.
**Responsibility:** Desenvolvedor (Ex. 3.1 task 1-2)

### REQ-002: Guardrail 1 — source_document obrigatório
**Outcome:** Toda resposta que passa para o atendente contém o campo `source_document` preenchido ou a resposta é rejeitada e substituída por mensagem padrão segura.
**Metric:** Taxa de bloqueio por source_document faltante. Audit log registra cada rejeição.
**Responsibility:** Desenvolvedor (Ex. 3.1 task 2)

### REQ-003: Guardrail 2 — Carga Perigosa + Devolução não pode afirmar "sim"
**Outcome:** Se resposta menciona "carga perigosa" junto com "devolução", a resposta só passa se explicitamente nega a possibilidade de devolver (contém negativa). Se afirma que devolução é possível, a resposta é bloqueada.
**Metric:** Audit log registra cada acionamento do guardrail; sensores testam casos limite (carga perigosa vs perigosa+devolução).
**Responsibility:** Desenvolvedor (Ex. 3.1 task 2)

### REQ-004: Code review identifica problemas em geração por Copilot
**Outcome:** Desenvolvedor realiza code review manual de feedback-handler.ts gerado por Copilot. Identifica mínimo 4 problemas (violações AGENTS.md + segurança + bugs).
**Metric:** Número de problemas identificados ≥ 4. Comparison com Claude review.
**Responsibility:** Desenvolvedor (Ex. 3.2 task 1)

### REQ-005: Feedback-handler reescrito segue AGENTS.md
**Outcome:** Código reescrito não contém: `as any`, `console.log`, `require` dinâmico, logging de dados pessoais. Usa Zod para validação de input, pino para logging.
**Metric:** Lint + type-check passam sem warnings. Code review humano confirma conformidade.
**Responsibility:** Desenvolvedor (Ex. 3.2 task 3)

## 2. USER STORIES

### US-001: Como desenvolvedor, quero que respostas do assistente tenham estrutura garantida para que possa validar consistentemente

**Story:** Um desenvolvedor de manutenção do sistema precisa processar respostas do assistente num log ou pipeline. Hoje, a resposta é texto livre — pode não ter `source_document`, pode ter campos extras. Quer um schema Zod que:
- Define exatamente quais campos são esperados
- Rejeita campos extras (discriminatedUnion)
- Valida tipos (string, number, enum)
- Rejeita valores inválidos (ex: confidence_score fora de 0-1)

**Acceptance Criteria:**
- ✅ Schema Zod define estrutura esperada com tipo forte
- ✅ Rejeita campos extras
- ✅ Rejeita valores fora de range
- ✅ Vinculado a REQ-001

---

### US-002: Como atendente, quero respostas sobre carga perigosa que sejam corretas segundo POL-001, para que não dê informação errada ao cliente

**Story:** Um atendente recebe uma pergunta: "Posso devolver carga perigosa classe 3?" O assistente responde "Sim, mediante autorização prévia..." (alucinação — POL-001 seção 3.2 proíbe devolução de carga perigosa). A resposta é retornada com confiança alta. O atendente passa a informação ao cliente, cliente tenta devolver, é rejeitado.

Quer um guardrail que:
- Se resposta menciona "carga perigosa" + "devolução", valida que a resposta contém a negativa ou bloqueia
- Bloqueia silenciosamente (mensagem padrão) para HITL

**Acceptance Criteria:**
- ✅ Guardrail bloqueia "Sim, devolução é possível" para carga perigosa
- ✅ Guardrail permite "Não, carga perigosa não pode ser devolvida"
- ✅ Teste cobre casos limite (só "perigosa", só "devolução", ambas sem negativa, ambas com negativa)
- ✅ Vinculado a REQ-003

---

### US-003: Como desenvolvedor, quero revisar código gerado por IA com critério antes de mergear, para garantir segurança e conformidade

**Story:** O Copilot gerou um módulo de feedback. Antes de mergear, preciso revisar:
- Não usa `as any` sem validação
- Não usa `console.log` em lugar de pino
- Não loga dados pessoais
- Usa `require` estático, não dinâmico

Preciso de um processo de revisão estruturado (minha lista + Claude como segundo reviewer) que identifique problemas reais.

**Acceptance Criteria:**
- ✅ Revisão manual identifica ≥ 4 problemas
- ✅ Claude review confirma ou expande lista
- ✅ Comparação honesta humano vs IA
- ✅ Vinculado a REQ-004

---

### US-004: Como desenvolvedor, quero código que siga AGENTS.md de forma verificável, para que o sistema seja mantível e seguro

**Story:** Código reescrito (feedback-handler) deve passar em:
- `npm run lint` (sem warnings)
- `npx tsc --noEmit` (type-check strict)
- Auditoria manual de padrões AGENTS.md

**Acceptance Criteria:**
- ✅ Lint sem warnings
- ✅ Type-check sem erros
- ✅ Nenhum `as any`
- ✅ Pino logging, sem console.log
- ✅ Zod validation, sem `as any`
- ✅ Vinculado a REQ-005

## 3. SCOPE BOUNDARIES

### Dentro (IN SCOPE)
- ✅ Definição do schema Zod para structured output
- ✅ Implementação de response-validator.ts com 2 guardrails
- ✅ Code review manual de feedback-handler.ts
- ✅ Reescrita de feedback-handler seguindo AGENTS.md
- ✅ Testes unitários para guardrails (mínimo 2 por guardrail)

### Fora (OUT OF SCOPE)
- ❌ Ajuste de prompt do modelo para responder em JSON (fase 4)
- ❌ Integração de response-validator no endpoint (fase 4)
- ❌ Feedback API completa (apenas exemplo de código review)
- ❌ Observabilidade / monitoramento em produção
- ❌ Design de UI para HITL

### NÃO DEVE (Negative Specs)
- ❌ Response-validator não deve deixar passar resposta sem `source_document`
- ❌ Guardrail 2 não deve permitir "Sim, devolução de carga perigosa é possível" mesmo com confiança alta
- ❌ Código reescrito não deve usar `as any`
- ❌ Não deve logar dados pessoais (e-mail, nome de atendente)

## 4. CONSTRAINTS

### Técnicas
- TypeScript strict mode (AGENTS.md)
- Zod para validação de schemas
- Pino para logging (nunca console.log)
- Imports estáticos (nunca require dinâmico)
- Nenhum campo extra no schema (discriminatedUnion ou strict validation)

### De Negócio
- Zero tolerância para informação sobre carga perigosa sem negativa (segurança do cliente)
- Response-validator é pré-requisito para go-live (bloqueante — AD-001)
- Código deve passar em lint + type-check antes de merge

### Regulatórias
- POL-001 seção 3.2 define exceção de carga perigosa (ANTT classes 1-6)
- Feedback-handler pode processar dados pessoais — logging de e-mail é violação de LGPD (indiretamente, via AGENTS.md)

## 5. NFRs OBRIGATÓRIOS

| NFR | Aplicável | Status | Notes |
|---|---|---|---|
| **Performance** | Sim | DESIGN | response-validator < 50ms latência; guardrails regex-based (fast) |
| **Segurança** | Sim | DESIGN | Nenhum campo sensível logado; rejeição silenciosa (sem expor erro); bloqueio de informação perigosa |
| **Acessibilidade** | Não | N/A | Não aplicável (API backend) |
| **Observabilidade** | Sim | DESIGN | Audit log em buffer (preferencial) com fallback síncrono; contadores de cada guardrail; sensor de cobertura de testes |

## 6. VERIFICATION CRITERIA (VC-XX)

| VC ID | QUANDO | ENTÃO | DEVE | Sensor | Type |
|---|---|---|---|---|---|
| VC-001 | Schema Zod é instanciado | Rejeita resposta sem `answer` | Lança erro de validação | Unit test: Zod.parse() com campo faltando | [C] |
| VC-002 | Schema Zod valida confidence_score | Rejeita valor fora de [0, 1] | Lança erro de validação | Unit test: confidence_score = 1.5 | [C] |
| VC-003 | Guardrail 1 é acionado | Resposta sem source_document | Rejeita e retorna mensagem padrão | Unit test: resposta vazia em source_document | [C] |
| VC-004 | Guardrail 1 é acionado | Resposta com source_document vazio ("") | Rejeita (rejeita string vazia) | Unit test: source_document = "" | [C] |
| VC-005 | Guardrail 2 é acionado | Resposta menciona "carga perigosa" + "devolução" + nega | Deixa passar | Unit test: "Não pode devolver carga perigosa" | [C] |
| VC-006 | Guardrail 2 é acionado | Resposta menciona "carga perigosa" + "devolução" + afirma possibilidade | Bloqueia e registra em audit | Unit test: "Sim, pode devolver carga perigosa" | [C] |
| VC-007 | Guardrail 2 é acionado | Resposta menciona só "carga perigosa" (sem "devolução") | Deixa passar (fora do escopo) | Unit test: apenas "classes 1-6 são perigosas" | [C] |
| VC-008 | Code review é realizado | feedback-handler.ts é revisto manualmente | Identifica ≥ 4 problemas reais | Checklist de review vs AGENTS.md | [M] |
| VC-009 | Feedback-handler é reescrito | `npm run lint` | Sem warnings | CI lint step | [C] |
| VC-010 | Feedback-handler é reescrito | `npx tsc --noEmit` | Sem erros type-check | CI type-check step | [C] |
| VC-011 | Feedback-handler é reescrito | Busca por `console.log` no código | Zero occurrências | Grep search | [C] |
| VC-012 | Feedback-handler é reescrito | Busca por `as any` no código | Zero occurrências (sem validação precedente) | Grep search | [C] |
| VC-013 | Feedback-handler é reescrito | Busca por `require(` (dinâmico) | Zero occurrências; imports estáticos | Grep search | [C] |
| VC-014 | Feedback-handler é reescrito | Busca por `attendantEmail` ou dados pessoais em logs | Zero occurrências em logger | Grep search | [C] |

---

## Checklist de Completude (v9 — 10 itens)

- ✅ Cada US tem REQ(s) vinculado
- ✅ Cada REQ tem VC(s) testável(is)
- ✅ Scope explícito (IN/OUT/NÃO DEVE)
- ✅ Constraints técnicas, de negócio, regulatórias mapeadas
- ✅ NFRs endereçados (Performance, Segurança, Observabilidade)
- ✅ Nenhum termo vago (ex: "funcionar bem" → específico: "< 50ms", "zero campos sensíveis logados")
- ✅ Acceptance Criteria são SMART (Specific, Measurable, Achievable, Relevant, Time-bound)
- ✅ VCs cobrem casos-limite (ex: confidence_score = 1.5, source_document = "")
- ✅ Sensor de cada VC é identificável (Unit test [C], Manual [M], Integration [I])
- ✅ Rastreabilidade REQ → VC → Task está mapeada (será feita em ANALYZE)

**Status:** ✅ SPEC READY FOR CLARIFY
