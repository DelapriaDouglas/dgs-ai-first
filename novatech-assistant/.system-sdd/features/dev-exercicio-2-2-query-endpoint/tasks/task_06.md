# TQ-06: Retry/backoff e logging estruturado
**Status:** ✅ Concluída (planejamento)

## Onde
- `src/services/completion.ts`
- `src/services/search.ts`
- `src/shared/logger.ts`

## Critério de aceite
- Falhas transitórias têm retry com backoff.
- Logs estruturados sem `console.log`.
