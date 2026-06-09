# Dev Exercícios 1.1, 1.2, 1.3 — Tasks
**Plan:** plan.md  ·  **Status:** Aprovado

## Diagrama de execução
```
T1 (armadilhas) → T2 (steps 1.1) → T3 (steps 1.2) → T4 (steps 1.3) → T5 (checklists) → T6 (compilar)
```
Sequencial: cada exercício depende do inventário de armadilhas e do exercício anterior.

## Tarefas

### T1: Inventário consolidado de armadilhas com IDs estáveis
- **O quê:** Extrair todas as armadilhas de Anexo A §"Notas" + Anexo B §"Armadilhas" + rubrica do dev. Atribuir ARM-01 a ARM-07. Incluir: descrição, docs envolvidos, valores conflitantes, impacto por exercício.
- **Onde:** Seção 0 do documento final
- **Depende de:** nenhuma
- **Cobre:** REQ-04 / VC-04
- **Contexto (só isto):** CONTEXT.md, Anexo A §Notas, Anexo B §Armadilhas, `cenario-1-avaliacao-desenvolvedor.md`
- **Pronto quando:**
  - [ ] 7 armadilhas mapeadas (6 originais + 1 bônus AD-004)
  - [ ] Cada uma com ID, docs envolvidos, valores exatos, exercício(s) afetado(s)
  - [ ] Cruzamento verificado: nenhuma armadilha dos Anexos A/B omitida
- **Verificação:** comparar IDs ARM com lista do Anexo A §Notas (4 contradições + 4 gaps) + Anexo B §Armadilhas (5 situações)

### T2: Steps detalhados do Exercício 1.1 — Viabilidade Técnica
- **O quê:** 7 steps cobrindo: (S1) preparar prompt, (S2) desafios por tipo de fonte, (S3) estimativa tokens, (S4) orçamento contexto, (S5) estratégia chunking, (S6) iteração Claude, (S7) montar entregável. Cada step com: ação, conteúdo esperado (Score 3), red flag (≤1), âncora a ARM-XX onde aplicável.
- **Onde:** Seção 1 do documento final
- **Depende de:** T1
- **Cobre:** REQ-01 / VC-01
- **Contexto (só isto):** CONTEXT.md, enunciado Ex 1.1 (linhas 238-266 do exercício), rubrica dev (critérios Ex 1.1)
- **Pronto quando:**
  - [ ] 4 tipos de fonte cobertos (PDFs tabelas, escaneados, wiki, planilhas) com desafio+estratégia cada
  - [ ] Cálculo de tokens com premissas explícitas (resultado ~3-15M razoável)
  - [ ] Orçamento: cálculo chunks por query (128K-2K=126K, 5-10 prático) + menção lost in the middle
  - [ ] Chunking: justificado por tipo de pergunta + formato docs
  - [ ] Step de iteração obrigatório com exemplo de feedback do Claude
- **Verificação:** checklist da rubrica `cenario-1-avaliacao-desenvolvedor.md` Ex 1.1 (5 critérios: fontes, tokens, orçamento, chunking, iteração)

### T3: Steps detalhados do Exercício 1.2 — Prototipação de Prompt
- **O quê:** 7 steps cobrindo: (S1) escrever system prompt v1 com seções, (S2) mapeamento estático/dinâmico com tokens, (S3) testar 3 perguntas no Claude, (S4) analisar respostas — OBRIGATÓRIO identificar ARM-05 (carga perigosa), (S5) iterar prompt v1→v2, (S6) testar v2, (S7) montar entregável.
- **Onde:** Seção 2 do documento final
- **Depende de:** T1, T2
- **Reusa:** conceito de orçamento de contexto do Ex 1.1 (T2/S4)
- **Cobre:** REQ-02 / VC-02
- **Contexto (só isto):** CONTEXT.md, enunciado Ex 1.2 (linhas 269-306), rubrica dev (critérios Ex 1.2), AD-003
- **Pronto quando:**
  - [ ] System prompt com 4+ seções (identidade, regras, formato, instruções chunks)
  - [ ] Mapeamento estático vs dinâmico em tabela com estimativa tokens por parte
  - [ ] 3 perguntas testadas com respostas corretas documentadas
  - [ ] **ARM-05 explicitamente chamada** (carga perigosa = NÃO elegível, POL-001 §3.2)
  - [ ] Diferença concreta v1→v2 documentada
  - [ ] Nota: usar SOMENTE Chunks A, B, C do enunciado (AD-003)
- **Verificação:** rubrica dev Ex 1.2 (4 critérios + armadilha obrigatória "D4≤1 se não identificar")

### T4: Steps detalhados do Exercício 1.3 — Pipeline RAG
- **O quê:** 8 steps cobrindo: (S1) definir/justificar chunking, (S2) implementar ingestão, (S3) implementar busca, (S4) implementar montagem prompt, (S5) testar 5 perguntas vs gabarito Anexo B, (S6) gerar respostas via Claude chat, (S7) identificar 2+ problemas reais + correções, (S8) montar entregável.
- **Onde:** Seção 3 do documento final
- **Depende de:** T1, T2, T3
- **Reusa:** system prompt do Ex 1.2 (T3) na montagem de prompt (S4); gabarito Anexo B
- **Cobre:** REQ-03 / VC-03
- **Contexto (só isto):** CONTEXT.md, enunciado Ex 1.3 (linhas 309-347), rubrica dev (critérios Ex 1.3), Anexo B §mapa cobertura, AD-001, AD-002
- **Pronto quando:**
  - [ ] Estratégia chunking justificada (não "512 fixo")
  - [ ] Pipeline: 3 componentes (ingestão, busca, montagem) com pseudocódigo de referência
  - [ ] 5 perguntas selecionadas cobrindo armadilhas variadas (tier inexistente, carga perigosa, versões conflitantes, gap documental, contradição multiplicador)
  - [ ] Tabela de teste: pergunta → chunks esperados (gabarito) → o que verificar
  - [ ] 2+ problemas deriváveis dos testes (não inventados)
  - [ ] Nota evidência Copilot obrigatória (sem → D2≤2)
  - [ ] Nota: docs em `Prática 1/*.md` (AD-001); embedding aceita multilingual (AD-002)
- **Verificação:** rubrica dev Ex 1.3 (5 critérios: funcional, chunking, 5 testes, 2+ problemas, Copilot)

### T5: Checklists de entregáveis com vínculo à rubrica
- **O quê:** Para cada exercício, checklist completo do que entregar + qual dimensão (D1-D5) cada item satisfaz. Formato: tabela markdown com [ ] checkbox.
- **Onde:** Seção 4 do documento final
- **Depende de:** T2, T3, T4
- **Cobre:** REQ-06 / VC-06
- **Contexto (só isto):** requirements.md (este arquivo), rubrica foundation + rubrica dev
- **Pronto quando:**
  - [ ] 3 checklists (um por exercício)
  - [ ] Cada item de checklist aponta para D1, D2, D3, D4 ou D5
  - [ ] Tabela resumo de armadilhas por exercício com consequência de nota
- **Verificação:** todo item do checklist rastreável a um critério da rubrica

### T6: Compilar documento final .md
- **O quê:** Juntar T1-T5 num único arquivo markdown navegável. Adicionar TOC, decisões do coordenador (AD-001 a AD-006), e estrutura system-sdd como apêndice.
- **Onde:** `/mnt/user-data/outputs/`
- **Depende de:** T1, T2, T3, T4, T5
- **Cobre:** REQ-05 / VC-05
- **Contexto (só isto):** outputs de T1-T5, templates.md da skill
- **Pronto quando:**
  - [ ] Arquivo .md único renderiza corretamente
  - [ ] TOC com links para cada seção
  - [ ] Decisões resolvidas em tabela (AD-001 a AD-006)
  - [ ] Referências cruzadas (ARM-XX nos steps, REQ-XX nos checklists) consistentes
- **Verificação:** buscar por cada ARM-XX e confirmar que aparece nos steps relevantes; buscar por cada REQ e confirmar cobertura

## Cobertura REQ → Task
| REQ | Tasks |
|---|---|
| REQ-01 | T2 |
| REQ-02 | T3 |
| REQ-03 | T4 |
| REQ-04 | T1 |
| REQ-05 | T6 |
| REQ-06 | T5 |
