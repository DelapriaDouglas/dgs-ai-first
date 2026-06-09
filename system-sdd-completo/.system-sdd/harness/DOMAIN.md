# DOMAIN (recorte DDD)
**Atualizado:** 2026-06-02  ·  **Feature:** Dev Exercícios 1.1, 1.2, 1.3

## Bounded Contexts
- **BC-Viabilidade** (Ex 1.1): análise técnica — tipos de fonte, tokens, orçamento de contexto, chunking. Cápsula própria? não (1 exercício)
- **BC-PromptEng** (Ex 1.2): prototipação de prompt — system prompt, contexto estático/dinâmico, teste, iteração. Cápsula própria? não
- **BC-Pipeline** (Ex 1.3): construção RAG — ingestão, embedding, retrieval, montagem prompt, testes vs gabarito. Cápsula própria? não
- **BC-DocNovaTech**: fonte de verdade — 5 docs + chunks + armadilhas. Compartilhado pelos 3 BCs acima.
- **BC-Avaliação**: rubrica — 5 dimensões, regras de corte, armadilhas obrigatórias. Compartilhado.

## Linguagem Ubíqua
### BC-DocNovaTech
- **Chunk**: trecho de documento indexado para retrieval no RAG
- **Armadilha**: contradição ou gap propositalmente plantado na documentação para testar pensamento crítico
- **Tier**: classificação de cliente (Gold/Silver/Standard — nenhum outro)
- **Documento normativo**: POL/PROC/SLA — fonte confiável, validada
- **Documento informal**: FAQ — NÃO validado, pode conter info desatualizada

### BC-Avaliação
- **Score 3**: nível máximo — específico, profundo, aplicado ao NovaTech
- **Red flag**: padrão que resulta em score ≤1 automaticamente
- **Gate humano**: ponto de pausa onde o humano valida antes de avançar
- **Iteração**: ciclo gerar→avaliar→refinar visível e com diferença v1→v2

## Context Map
- BC-Viabilidade —[Customer/Supplier]→ BC-DocNovaTech (consome dados de formato/volume)
- BC-PromptEng —[Customer/Supplier]→ BC-DocNovaTech (consome chunks A/B/C do enunciado)
- BC-Pipeline —[Customer/Supplier]→ BC-DocNovaTech (ingere os 5 docs, valida vs Anexo B)
- BC-Viabilidade, BC-PromptEng, BC-Pipeline —[Conformist]→ BC-Avaliação (seguem rubrica)
- **ACL:** termos do exercício → linguagem ubíqua (ex: "context rot" = degradação por histórico longo; "lost in the middle" = info central ignorada)

## Grafo de Dependências (ordem)
- BC-DocNovaTech (base) → BC-Viabilidade (Ex 1.1) → BC-PromptEng (Ex 1.2) → BC-Pipeline (Ex 1.3)
- BC-Avaliação transversal (paralelo, consultado em todas as fases)
- Topológica: DocNovaTech, Avaliação, Ex1.1, Ex1.2, Ex1.3
- **Ex 1.1 e 1.2 são sequenciais** (prompt do 1.2 se beneficia da análise do 1.1)
- **Ex 1.3 depende dos dois anteriores** (pipeline implementa o que 1.1 analisou e 1.2 prototipou)

## Gaps de fronteira
- GAP-001: FAQ-45 contradiz PROC-042 v2 em limiar de desconto (>10 vs ≥8). Armadilha bônus confirmada pelo coordenador → registrar como armadilha, não como ambiguidade.
- GAP-002: Pasta `anexo-a-documentos-individuais/` não existe no repo. Resolvido → usar `Prática 1/*.md` (decisão do coordenador).
