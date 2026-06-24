# STANDARDS (nível de projeto)
**Atualizado:** 2026-06-16

## Engineering baseline
- TypeScript com tipagem explícita; evitar `as any`.
- Validação de contratos de entrada/saída com Zod.
- Logging estruturado com pino; evitar `console.log`.
- Tratamento explícito de erro com tipos de domínio em `src/shared/errors.ts`.

## Padrões por camada
- `src/functions/*/handler.ts`: orquestração HTTP trigger, sem regra de negócio pesada.
- `src/services/*`: lógica de integração (search, completion, prompt-builder).
- `src/shared/*`: tipos, config, erros e logger comuns.
- Testes: unitário em `tests/unit`, integração em `tests/integration`.

## Guardrails de segurança operacional
- Least privilege em MCP obrigatório.
- Fontes de negócio (`docs/novatech`, `data/retrieval-corpus`) tratadas como leitura.
- Mudança de spec em execução exige registro de decisão no ledger da feature.

## Sensores mandatórios na fase de estruturação
- JSON válido para `.mcp/mcp.json`.
- Coerência entre entregáveis e critérios de avaliação do exercício.
- Sem alteração de código de produção nesta rodada (apenas planejamento/artefatos).
