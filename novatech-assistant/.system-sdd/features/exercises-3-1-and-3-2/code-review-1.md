# Code Review 1 - response-validator.ts

## Revisao Humana (manual)

Problemas identificados na versao inicial planejada:

1. Schema aceitava falha de source_document apenas no parse generico:
- Classificacao: bug potencial
- Risco: perda de rastreabilidade por nao diferenciar motivo de rejeicao
- Correcao aplicada: mapeamento explicito para `GUARDRAIL_1_MISSING_SOURCE` quando a issue do Zod envolve `source_document`

2. Guardrail de carga perigosa sem normalizacao de acentos:
- Classificacao: bug potencial
- Risco: respostas com variacoes como "devolucao/devolução" poderiam escapar
- Correcao aplicada: normalizacao com `normalize("NFD")` + remocao de diacriticos antes do match

3. Lista de termos fixa e nao configuravel:
- Classificacao: violacao de requisito (CLARIFY F-002 B+D)
- Risco: manutencao dificil e baixa adaptabilidade
- Correcao aplicada: `ResponseValidatorConfig` com listas configuraveis e defaults

## Segunda Revisao (Claude - checklist comparativo)

Pontos reforcados:

1. Necessidade de `.strict()` no schema para impedir campos extras
2. Necessidade de auditoria deterministica por motivo de bloqueio
3. Necessidade de fallback seguro diferenciado por guardrail

## Comparacao

Concordancias:
- Diferenciar motivo de rejeicao no guardrail 1
- Melhorar robustez do guardrail 2 para variacoes linguisticas
- Tornar auditoria observavel

Divergencia pequena:
- Revisao humana sugeriu buffer como default; segunda revisao aceitava sync.
- Decisao final: buffer como preferencial, com fallback sync via config.

## Correcao Final Aplicada

Arquivo atualizado:
- `src/services/response-validator.ts`

Evidencias de correcao:
- `ValidationRejectionReason` explicito
- `normalizeText` + aliases configuraveis
- `auditMode` configuravel (`buffer`/`sync`)
- fallback especifico para `source_document` e para carga perigosa/devolucao
