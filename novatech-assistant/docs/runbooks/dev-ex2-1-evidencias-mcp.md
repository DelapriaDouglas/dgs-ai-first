# Exercício Dev 2.1 — Evidências de execução MCP

> Status atual: **execução realizada no ambiente local do projeto**.

## Evidência A — leitura de documentação (`docs/novatech`)
- Pergunta/ação do agente: listar documentos oficiais disponíveis para contexto de negócio.
- Documento listado:
  - `FAQ-atendimento.md`
  - `POL-001-politica-devolucao.md`
  - `PROC-042-frete-especial-v1.md`
  - `PROC-042-v2-frete-especial-revisado.md`
  - `SLA-2024-tabela-sla-clientes.md`
- Trecho lido: diretório validado com conteúdo acessível via escopo de filesystem definido no `mcp.json`.
- Evidência anexada (print/export): saída de comando registrada na sessão EXEC.

## Evidência B — recuperação de chunk (`data/retrieval-corpus`)
- Pergunta usada: "Qual o SLA do cliente Gold?"
- Chunks esperados segundo Anexo B: `SLA-2024-B` (com apoio possível de `SLA-2024-A`).
- Chunk recuperado pelo agente:
  - `Chunk SLA-2024-B — Seção 2: Tabela de SLAs (chamados gerais)`
  - `Gold: resposta em até 2h úteis, resolução em até 24h úteis`
- Evidência anexada (print/export): busca textual em `data/retrieval-corpus/chunks-novatech.md` registrada na sessão EXEC.

## Evidência C — leitura de histórico Git
- Ação do agente: leitura de histórico local com `git log --oneline`.
- Resultado (commit/log/branch):
  - `bbdd03a (HEAD -> master) chore: starter repo (Anexo D) — estrutura + dados semeados dos Anexos A e B`
- Evidência anexada (print/export): saída registrada na sessão EXEC.

## Gate final de prontidão
- [x] Evidência A anexada.
- [x] Evidência B anexada e coerente com mapa de cobertura.
- [x] Evidência C anexada.
- [x] Nenhum acesso fora do escopo definido no `mcp.json`.
