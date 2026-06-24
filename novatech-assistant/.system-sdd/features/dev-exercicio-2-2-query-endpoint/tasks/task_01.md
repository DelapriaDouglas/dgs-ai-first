# TQ-01: Setup endpoint e validação de input
**Status:** ✅ Concluída (EXEC)

## Onde
- `src/functions/query/handler.ts`
- `src/functions/query/validator.ts`

## Critério de aceite
- POST `/api/query` rejeita payload sem `question` com 400.
- Contrato validado por Zod.

## Evidência
- `src/functions/query/validator.ts` criado com schema Zod (`question` obrigatório).
- `src/functions/query/handler.ts` implementado com retornos 405/400/202.
- `tests/integration/query-endpoint.spec.ts` cobrindo method inválido, payload inválido e payload válido.
