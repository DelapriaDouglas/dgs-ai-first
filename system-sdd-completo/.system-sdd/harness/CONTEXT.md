# CONTEXT (destilado)
**Atualizado:** 2026-06-02  ·  **Feature foco:** Dev Exercícios 1.1, 1.2, 1.3 — Cenário-Âncora 1

## Stack (só o relevante)
- Trilha: Certificação AI First — DGS / DB1 Global Software
- Papel avaliado: Desenvolvedor (camada de implementação)
- Ferramentas: Claude (chat) nos 3 exercícios; GitHub Copilot no 1.3
- Pipeline RAG alvo: Python + ChromaDB + sentence-transformers (`all-MiniLM-L6-v2` ou multilingual aceito) + LangChain (opcional)
- LLM de referência: GPT-4o (128K tokens janela) — Azure OpenAI (NovaTech já tem licenças M365 E3)

## Restrições ativas
- Entregáveis devem usar **apenas** informações dos 5 docs NovaTech (fonte de verdade) + Anexo B (chunks RAG)
- Ex. 1.2: usar **somente** os 3 chunks citados no enunciado (Chunk A, B, C), não Anexo B
- Ex. 1.3: docs individuais estão em `Prática 1/*.md` (pasta `anexo-a-documentos-individuais/` referenciada no enunciado não existe no repo)
- Avaliação: 5 dimensões (D1 Conceitual, D2 Ferramentas, D3 Entregável, D4 Pensamento Crítico, D5 Aplicabilidade) × escala 1-3
- Regras de corte: armadilha não identificada → D4≤1; v1≈v2 → D2≤1; sem evidência Copilot → D2≤2

## Fatos do projeto que importam agora
- NovaTech: logística, 1.200 func., 45 atendentes, 320 chamados/dia (60% consulta docs)
- Base documental: ~800 PDFs SharePoint + ~400 wiki Confluence + ~50 XLSX rede = ~1.250 fontes
- 5 docs-chave: POL-001 (devolução, normativo), PROC-042 v1 (frete, s/ vigência), PROC-042 v2 (frete revisado, s/ obsolescência v1), SLA-2024 (contratual), FAQ (informal, NÃO validado)
- PROC-042 v1 vs v2: 3 contradições numéricas (multiplicadores, fator peso, prazo adicional) + descontos divergentes
- Tiers: Gold/Silver/Standard — Platinum NÃO existe
- Carga perigosa: NÃO elegível devolução padrão (POL-001 §3.2) → Gestão Riscos ramal 4500
- FAQ-32 (carga perigosa+expresso) e FAQ-38 (carga danificada): sem doc formal respaldando
- FAQ-45 (desconto >10 fretes) contradiz PROC-042 v2 (≥8 fretes) — armadilha bônus
- Anexo B: 22 chunks + mapa cobertura (gabarito pergunta→chunks esperados)

## Fora de contexto (ignorar)
- Exercícios de outros papéis (DM, PS, TL, QA) — exceto critérios de avaliação que se cruzam
- Cenários 2 e 3 (ainda em versão preliminar)
- Implementação real do pipeline em produção (escopo é PoC/protótipo)
