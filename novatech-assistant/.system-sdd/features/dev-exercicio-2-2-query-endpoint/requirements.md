# Dev Exercício 2.2 — Requirements
**Atualizado:** 2026-06-16  ·  **Domínio:** BC-Query

## 1. Outcomes
- **REQ-22-01:** `specs/query-endpoint/tasks.md` contém tasks atômicas com ID, descrição, aceite, dependências e estimativa.
- **REQ-22-02:** primeira task está definida para execução com escopo e saída esperada claros.
- **REQ-22-03:** revisão crítica prévia identifica no mínimo 2 riscos técnicos reais antes do code review.

## 2. Scope boundaries
**Dentro:** decomposição plan -> tasks e preparação da execução da primeira task.  
**Fora:** implementação efetiva no `src/` e geração final de código nesta rodada.

**NÃO deve:**
- Não criar task com múltiplos entregáveis.
- Não usar critério de aceite vago.

## 3. Constraints
- Seguir padrões do plan simulado: Azure Functions v4, TypeScript, Zod, retry/backoff, pino.
- Estrutura de paths conforme Anexo C.

## 4. Prior decisions
- AD-dev22-001, AD-dev22-002, AD-dev22-003.

## 5. Task breakdown
- TQ-01 Setup endpoint e validação de input.
- TQ-02 Integração embedding.
- TQ-03 Integração search top-5.
- TQ-04 Prompt builder com context budget.
- TQ-05 Chamada GPT-4o e resposta com source_document.
- TQ-06 Observabilidade e retry policy.
- TQ-07 Testes de integração do endpoint.

## 6. Verification criteria
| ID | Critério | Cobre | Sensor |
|---|---|---|---|
| VC-22-01 | QUANDO revisar tasks.md ENTÃO cada task DEVE ser implementável e testável isoladamente | REQ-22-01 | [C] checklist de atomicidade |
| VC-22-02 | QUANDO validar aceite ENTÃO todos os critérios DEVEM ser objetivos e verificáveis | REQ-22-01 | [C] checklist de critérios |
| VC-22-03 | QUANDO preparar TQ-01 ENTÃO escopo e arquivos-alvo DEVEM estar explícitos | REQ-22-02 | [C] revisão documental |
| VC-22-04 | QUANDO revisar criticamente ENTÃO DEVE haver >=2 pontos técnicos reais | REQ-22-03 | [C] revisão documental |
