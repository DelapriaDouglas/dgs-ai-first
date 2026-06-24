# Query Endpoint — Tasks (Dev 2.2)

## Contexto de entrada
- Plan de referência: Azure Function HTTP trigger para `/api/query`.
- Padrões obrigatórios: TypeScript, Azure Functions v4, Zod, retry com exponential backoff, logging estruturado com pino.
- Dependências do cenário: index de busca populado e `prompts/system-prompt.md` finalizado.

## Tasks atômicas
| ID | Descrição | Critérios de aceite verificáveis | Dependências | Estimativa |
|---|---|---|---|---|
| TQ-01 | Criar esqueleto do endpoint e validação de input com Zod | 1) Handler aceita apenas `POST` em `/api/query`; 2) body sem `question` retorna 400 com erro tipado; 3) schema Zod centralizado em `src/functions/query/validator.ts` | — | P |
| TQ-02 | Integrar geração de embeddings da pergunta | 1) Pergunta validada é convertida em embedding antes do retrieval; 2) falha na dependência retorna erro controlado; 3) sem `console.log` | TQ-01 | M |
| TQ-03 | Integrar busca top-5 chunks no Azure AI Search | 1) Endpoint solicita no máximo 5 chunks; 2) retorno preserva `source_document`; 3) erro de busca é logado com contexto | TQ-02 | M |
| TQ-04 | Montar prompt respeitando context budget ADR-0002 | 1) builder limita budget para system + chunks + pergunta; 2) chunks excedentes são truncados por prioridade; 3) prompt final inclui instrução de vigência de documento | TQ-03 | M |
| TQ-05 | Integrar completion GPT-4o e formatar resposta final | 1) Resposta inclui `answer` e `source_document`; 2) quando não houver chunk relevante, retorna fallback explícito sem alucinar; 3) contrato de saída validado | TQ-04 | M |
| TQ-06 | Adicionar retry/backoff e logging estruturado | 1) chamadas Azure usam retry exponencial para falhas transitórias; 2) logs via pino com correlation id; 3) sem vazamento de payload sensível | TQ-05 | M |
| TQ-07 | Escrever testes de integração do endpoint | 1) cenários: sucesso, input inválido, erro de dependência, sem cobertura de chunk; 2) testes independentes e reproduzíveis; 3) fixtures em `tests/fixtures` | TQ-06 | G |

## Execução atual
- **Task executada:** TQ-01
- **Arquivos implementados:** `src/functions/query/handler.ts`, `src/functions/query/validator.ts`, `tests/integration/query-endpoint.spec.ts`
- **Resultado obtido:** endpoint com validação determinística de entrada e cobertura inicial de integração.
- **Próxima task:** TQ-02 (integração de embeddings).