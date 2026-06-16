# DOMAIN (recorte DDD — nível de projeto)
**Atualizado:** 2026-06-16  ·  **Projeto:** novatech-assistant

## Bounded Contexts
- **BC-Ingestao**: extração, chunking, embeddings e indexação.
- **BC-Query**: consulta semântica, montagem de contexto e resposta rastreável.
- **BC-Feedback**: captura de erro de resposta para melhoria contínua.
- **BC-Canal-Teams**: interface conversacional no Bot Framework.
- **BC-Painel-Web**: visualização operacional e métricas.
- **BC-Governanca-AI**: AGENTS.md, skills, specs, guardrails e MCP.

## Linguagem ubíqua (resumo)
- **Chunk**: unidade textual recuperada para contexto de resposta.
- **Context budget**: teto de tokens por parte do prompt (ADR-0002).
- **Documento vigente**: documento mais recente/prioritário em conflito (ADR-0003).
- **Source document**: referência de origem exibida junto à resposta.
- **Validation gate**: checkpoint humano obrigatório antes de avançar fase.

## Context Map
- BC-Ingestao -> BC-Query (fornece índice/chunks recuperáveis).
- BC-Query -> BC-Canal-Teams e BC-Painel-Web (consumo de respostas e métricas).
- BC-Feedback -> BC-Query (retroalimenta qualidade da resposta).
- BC-Governanca-AI cruza todos os BCs (padrões, spec e segurança operacional).

## Grafo de dependências macro
- Ingestao -> Query -> {Teams, Painel}
- Feedback paralelo a Query, com integração posterior em melhoria.
- Governanca-AI é transversal e antecede execução.

## Gaps de fronteira relevantes
- GAP-PRJ-001: formato definitivo de evidência de uso MCP (print, export chat, log estruturado).
- GAP-PRJ-002: política de leitura estritamente read-only por fonte no server filesystem.
