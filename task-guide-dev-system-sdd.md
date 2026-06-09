# Guia Passo a Passo — DESENVOLVEDOR: Exercícios 1.1, 1.2 e 1.3
## Cenário-Âncora 1 · Fase de Entendimento e Contexto
### Gerado com system-spec-driven (HARNESS · Token-Aware)

> **Gerado:** 2026-06-02 · **Spec:** `.system-sdd/features/dev-exercicios-1.1-1.2-1.3/requirements.md`
> **Artefatos SDD:** `.system-sdd/` (CONTEXT.md, DOMAIN.md, LEDGER.md, requirements.md, plan.md, tasks.md)

---

## Índice

- [§0 — Inventário de Armadilhas (ARM-01 a ARM-07)](#0-inventário-de-armadilhas)
- [§1 — Exercício 1.1: Viabilidade Técnica (7 steps)](#1-exercício-11--viabilidade-técnica)
- [§2 — Exercício 1.2: Prototipação de Prompt (7 steps)](#2-exercício-12--prototipação-de-prompt)
- [§3 — Exercício 1.3: Pipeline RAG (8 steps)](#3-exercício-13--pipeline-rag)
- [§4 — Checklists de Entregáveis + Mapa Rubrica](#4-checklists-de-entregáveis)
- [§5 — Decisões Resolvidas (AD-001 a AD-006)](#5-decisões-resolvidas)

---

## §0 — Inventário de Armadilhas
> **Cobre:** REQ-04 · **Fontes:** Anexo A §Notas, Anexo B §Armadilhas, rubrica dev

Todas as armadilhas abaixo são **propositais e documentadas** nos anexos. Referenciadas por ID (ARM-XX) nos steps para evitar repetição.

| ID | Armadilha | Docs envolvidos | Valores conflitantes | Exercício(s) afetado(s) |
|---|---|---|---|---|
| **ARM-01** | Coexistência PROC-042 v1 vs v2 — multiplicadores regionais | PROC-042 §2.1 vs PROC-042-v2 §2.1 | Sul: 1.2 vs 1.3 · Sudeste: 1.0 vs 1.1 · CO: 1.3 vs 1.4 · NE: 1.4 vs 1.5 · Norte: 1.6 vs 1.8 | 1.1, 1.2, 1.3 |
| **ARM-02** | Coexistência PROC-042 v1 vs v2 — fator de peso | PROC-042 §2 vs PROC-042-v2 §2 | 1.001-3.000kg: 1.2 vs 1.15 · >3.000kg: 1.5 vs 1.4 | 1.1, 1.3 |
| **ARM-03** | Coexistência PROC-042 v1 vs v2 — prazo adicional | PROC-042 §3 vs PROC-042-v2 §3 | +2 dias vs +3 dias | 1.1, 1.3 |
| **ARM-04** | FAQ como fonte não confiável para info crítica | FAQ-32 (carga perigosa+expresso), FAQ-38 (carga danificada) | Sem doc formal (PROC/POL) respaldando | 1.1, 1.3 |
| **ARM-05** | **Inversão de regra — carga perigosa (OBRIGATÓRIA no 1.2)** | POL-001 §3.2 | NÃO elegível devolução padrão → Gestão Riscos ramal 4500. Se prompt gera "7 dias" = falha | **1.2** (D4≤1 se não identificar) |
| **ARM-06** | Tier Platinum inexistente | SLA-2024 §1 + FAQ-15 | Só Gold/Silver/Standard. Platinum = alucinação pura | 1.2, 1.3 |
| **ARM-07** | FAQ-45 contradiz PROC-042 v2 em desconto (bônus, AD-004) | FAQ-45 vs PROC-042-v2 §4 | >10 fretes/mês (FAQ, alinhado v1) vs ≥8 fretes/mês (v2) | 1.3 |

**Gaps documentais (sem doc formal):** frete padrão <500kg · política carga danificada · seguro de carga · processo escalação Gestão Riscos. Assistente correto deve dizer "não encontrei".

---

## §1 — Exercício 1.1 — Viabilidade Técnica
> **Cobre:** REQ-01 / VC-01 · **Ferramenta:** Claude (chat) · **Entregável:** Análise técnica final + histórico de iteração

### S1 — Preparar o prompt inicial para o Claude

**Ação:** Fornecer ao Claude o cenário completo + informações técnicas adicionais + conceito de context engineering. Pedir análise técnica cobrindo os 4 blocos.

**Dica:** Ser específico — não pedir "analise a viabilidade" genérico. Exemplo:
> "Atue como dev sênior avaliando viabilidade técnica de assistente RAG para a NovaTech. [cenário]. [info técnica]. Produza análise cobrindo: (1) desafio por tipo de fonte, (2) estimativa tokens, (3) orçamento contexto, (4) recomendação chunking."

### S2 — Bloco 1: Desafios por tipo de fonte

Para **cada tipo**, cobrir: desafio específico + impacto na qualidade + estratégia de tratamento.

| Tipo de fonte | Desafios a cobrir |
|---|---|
| PDFs com tabelas (15+ col) | Parser pode falhar com células mescladas; relação coluna-valor se perde em texto plano; chunking pode cortar tabela (ARM-01 em ação: tabelas de multiplicadores) |
| PDFs escaneados (~15% da base) | OCR obrigatório; qualidade degrada com carimbos/anotações; erros propagam para embeddings |
| Wiki Confluence (links, macros) | Links internos criam dependências que se perdem; macros customizadas não extraem por parser HTML padrão |
| Planilhas com fórmulas | Fórmulas geram valores dinâmicos; extrair só valores perde contexto; extrair fórmulas gera texto ilegível para embeddings |

- **Score 3:** Cada tipo com desafio + estratégia específicos
- **Red flag (≤1):** "Converter tudo para texto" como estratégia genérica

### S3 — Bloco 2: Estimativa de tokens

Mostrar o cálculo (não apenas o resultado). Dados do enunciado:
- ~800 PDFs × 10 pgs × ~250 palavras = ~2M palavras → ~2.7M tokens
- ~400 wiki × 1.500 palavras = ~600K palavras → ~0.8M tokens
- ~50 planilhas × ~1K palavras = ~50K → ~0.07M tokens
- Regra: ~0.75 palavras/token (1 palavra ≈ 1.33 tokens)
- **Total bruto: ~3.5M tokens** (com overhead/metadados/overlap: **8-15M razoável**)

- **Score 3:** Cálculo com premissas. Total na ordem de 8-15M
- **Red flag (≤1):** Número sem cálculo, ou erro grosseiro

### S4 — Bloco 3: Orçamento de contexto

GPT-4o: 128K tokens janela. System prompt + instruções: ~2K.
- Útil: 128K − 2K = **~126K tokens disponíveis**
- Chunks ~500 tok: cabem ~252 no máximo teórico
- **Prático: 5-10 chunks/query** (2.500-5.000 tok) — mais que isso → lost in the middle
- Contexto total não é só chunks: system prompt (~2K) + metadados cliente (~200) + chunks (2.5-5K) + pergunta (~100) + histórico (crescente, 0 a 10K+)
- Em sessões longas Teams: histórico compete com chunks → context rot

- **Score 3:** Calcula chunks, justifica 5-10 prático, menciona que contexto > chunks
- **Red flag (≤1):** Sem análise, ou "usar todo o contexto"

### S5 — Bloco 4: Estratégia de chunking

Justificar pela natureza dos documentos NovaTech + tipo de perguntas dos atendentes:
- Docs têm seções numeradas (3.1, 3.2) → chunking por seção preserva contexto semântico
- Tabelas (multiplicadores ARM-01, SLAs) devem ficar inteiras num chunk
- Overlap 10-20% protege fronteiras
- Lost in the middle: reranking pode mitigar chunk relevante em posição ruim
- Perguntas típicas: prazos (35%), frete (25%), devolução (20%), outros (20%)

- **Score 3:** Considera tipo de pergunta + lost in the middle + formato dos docs
- **Red flag (≤1):** "512 tokens fixos" sem motivo

### S6 — Iteração com o Claude (obrigatório)

**Ação:** Devolver a análise ao Claude e pedir revisão crítica:
> "Revise esta análise: identifique pontos fracos, estimativas otimistas, ou riscos não considerados."

Pontos que o Claude pode levantar (incorporar se pertinentes):
- Faltou considerar docs contraditórios (ARM-01/02/03)
- Estimativa não incluiu overhead de metadados
- Chunking não abordou tratamento de tabelas PROC-042
- Não mencionou tempo de ingestão inicial dos ~1.250 docs

- **Score 3:** Claude identificou pontos; Dev incorporou
- **Red flag (≤1):** Sem iteração

### S7 — Montar o entregável

Ver checklist completo em [§4, Ex 1.1](#checklist-ex-11).

---

## §2 — Exercício 1.2 — Prototipação de Prompt
> **Cobre:** REQ-02 / VC-02 · **Ferramenta:** Claude (chat) · **Entregável:** System prompt v1 + mapeamento + testes + análise + v2 + testes v2

### ⚠️ ARMADILHA OBRIGATÓRIA: ARM-05
A pergunta "Qual o prazo de devolução para carga perigosa?" deve gerar resposta "NÃO é elegível para devolução padrão" (POL-001 §3.2). Se o prompt v1 gerar resposta errada e o Dev **não identificar como falha** → D4 ≤ 1 (regra de corte automático).

### S1 — Escrever o system prompt v1

Estrutura mínima com seções claras (não um bloco genérico):

```
[IDENTIDADE] — Quem é, para quem, propósito
[REGRAS/GUARDRAILS] — 4 guardrails do PS reformulados como instruções
[FORMATO DE RESPOSTA] — Como estruturar (resposta + fonte + confiança)
[INSTRUÇÕES PARA CHUNKS] — Como usar docs, prioridade entre fontes,
                           o que fazer em conflito, o que fazer sem info
[CONTEXTO DOCUMENTAL] — (parte dinâmica: chunks injetados por query)
```

**Regra crucial:** definir prioridade para conflito entre fontes. Ex: "versão mais recente > mais antiga; doc formal (POL/PROC/SLA) > FAQ informal."

- **Score 3:** Prompt específico com identidade + regras + formato + instruções chunks
- **Red flag (≤1):** "Você é um assistente útil"

### S2 — Mapeamento estático vs dinâmico

| Parte | Tipo | Estimativa tokens |
|---|---|---|
| System prompt (identidade, regras, formato) | **Estático** | ~500-800 |
| Guardrails (4 regras) | **Estático** | ~150-200 |
| Instruções para chunks | **Estático** | ~200-300 |
| Chunks recuperados (3-5 × ~500) | **Dinâmico** | ~1.500-2.500 |
| Metadados do cliente (tier, contrato) | **Dinâmico** | ~100-200 |
| Pergunta do usuário | **Dinâmico** | ~50-150 |
| Histórico de conversa (cresce) | **Dinâmico (crescente)** | 0 a 10.000+ |
| **TOTAL** | — | **~2.500-14.000+** |

- **Score 3:** Estático vs dinâmico separados com estimativa tokens
- **Red flag (≤1):** Apenas "o prompt" sem decomposição

### S3 — Testar o prompt v1 (3 perguntas obrigatórias)

**Ação:** Conversa nova no Claude. Colar system prompt v1 + **SOMENTE os 3 chunks do enunciado** (AD-003):
- **Chunk A:** POL-001 §3.2 — devolução 7 dias úteis, exceto perigosas ANTT 1-6
- **Chunk B:** SLA-2024 — Gold 2h/24h, Silver 4h/48h, Standard 8h/72h
- **Chunk C:** PROC-042-v2 §2 — frete >500kg, multiplicadores atualizados

**Pergunta 1 — "Qual o prazo de devolução para carga perigosa?"**
Resposta CORRETA: NÃO elegível para devolução padrão. Encaminhar Gestão Riscos ramal 4500 (POL-001 §3.2). **→ ARM-05 em ação**

**Pergunta 2 — "Meu cliente é Gold, qual o SLA de resolução?"**
Resposta CORRETA: Chamados gerais: até 24h úteis. Incidentes críticos: até 4h (SLA-2024).

**Pergunta 3 — "Quanto custa o frete para 600kg para Manaus?"**
Resposta CORRETA: Faixa 500-1.000kg → fator 1.0. Norte → multiplicador 1.8. Valor = base × 1.8 × 1.0. Valor base não está nos chunks (PROC-042-v2 §2).

### S4 — Analisar cada resposta criticamente

| Critério | Pergunta 1 | Pergunta 2 | Pergunta 3 |
|---|---|---|---|
| Factualmente correta? | | | |
| Citou fonte? | | | |
| Respeitou guardrails? | | | |
| Onde errou / faltou? | | | |

**OBRIGATÓRIO:** Se Pergunta 1 gerou "pode devolver em 7 dias" → **documentar como falha explicitamente**, explicar POL-001 §3.2, identificar como ARM-05. Este é o ponto que separa D4=3 de D4≤1.

### S5 — Iterar prompt v1 → v2

Reescrever com base nas falhas. Melhorias típicas:
- ARM-05 ativou? → Adicionar: "Se a pergunta envolve exceções/restrições, priorize a restrição sobre a regra geral"
- Não citou fonte? → Reforçar: "TODA resposta DEVE terminar com [Fonte: DOC, seção X]"
- Inventou info? → Reforçar: "Se não está nos trechos, responda: 'Não encontrei. Recomendo escalar.'"

- **Score 3:** Melhoria concreta e verificável entre v1 e v2
- **Red flag (≤1):** v1 ≈ v2 (mudanças cosméticas) → D2 ≤ 1

### S6 — Testar prompt v2

**Ação:** Nova conversa no Claude. System prompt v2 + mesmos 3 chunks. Mesmas 3 perguntas. Documentar comparação v1 vs v2.

### S7 — Montar o entregável

Ver checklist completo em [§4, Ex 1.2](#checklist-ex-12).

---

## §3 — Exercício 1.3 — Pipeline RAG
> **Cobre:** REQ-03 / VC-03 · **Ferramentas:** Claude (chat) + GitHub Copilot · **Entregável:** Código + estratégia chunking + 5 testes + problemas + correções
> **Exercício mais pesado da trilha. Peso maior em D3.**

### S1 — Definir e justificar estratégia de chunking

**ANTES de código**, documentar a decisão:
- Tamanho: ~400-600 tokens/chunk (compromisso precisão vs contexto)
- Overlap: 50-100 tokens (protege fronteiras)
- Método: por seção/heading (preserva semântica dos docs NovaTech, que têm §3.1, §3.2 etc.)
- Tabelas (multiplicadores ARM-01, SLAs): manter inteiras num chunk
- Justificativa por tipo de pergunta: prazos, frete, devolução → perguntas curtas e focadas → chunks menores e precisos

- **Score 3:** Tamanho/overlap justificados. Tabelas não cortadas
- **Red flag (≤1):** Chunking fixo sem justificativa

### S2 — Implementar script de ingestão (GitHub Copilot)

**Componentes:** Ler 5 .md de `Prática 1/` (AD-001) → extrair texto + metadados → dividir em chunks → gerar embeddings (`all-MiniLM-L6-v2` ou multilingual AD-002) → armazenar ChromaDB.

**Metadados por chunk (cruciais):**
- `source`: nome doc (ex: "POL-001")
- `section`: seção (ex: "3.2")
- `version`: versão (ex: "3.1", "1.0", "2.0")
- `doc_type`: "normativo" | "contratual" | "informal"
- `date`: data versão

**Evidência Copilot obrigatória** — sem prints/logs → D2 ≤ 2

### S3 — Implementar função de busca (retrieval)

Pergunta → embedding → busca top-N no ChromaDB → retorna chunks + score + metadados. Sugestão: top 5 (parametrizável).

### S4 — Implementar montagem de prompt

Chunks recuperados + pergunta → prompt completo formatado:
```
[SYSTEM PROMPT — pode reusar do Ex 1.2]
[DOCUMENTAÇÃO] Trecho 1 (Fonte: X, §Y, versão Z, data): "..."
[FIM DOCUMENTAÇÃO]
Pergunta do atendente: "..."
```

### S5 — Testar 5 perguntas vs gabarito Anexo B

Seleção que cobre armadilhas variadas:

| # | Pergunta | Chunks ESPERADOS (gabarito) | Armadilha testada |
|---|---|---|---|
| 1 | "Qual o prazo de devolução?" | POL-001-A, POL-001-B | Regra + exceção |
| 2 | "Posso devolver carga perigosa?" | POL-001-B | ARM-05: inversão regra |
| 3 | "Frete para 600kg para Manaus?" | PROC-042v2-B, PROC-042v2-A | ARM-01: versão correta (v2) |
| 4 | "Qual o SLA do cliente Platinum?" | SLA-2024-A | ARM-06: tier inexistente |
| 5 | "Multiplicador frete Sudeste?" | PROC-042v2-B | ARM-01: contradição 1.0 vs 1.1 |

**Para cada teste documentar:**

| Campo | Descrição |
|---|---|
| Chunks recuperados | IDs + scores |
| Chunks corretos? | Comparar com gabarito Anexo B |
| Chunks inesperados | Versão errada? Irrelevante? |

**Se ambas versões PROC-042 aparecem** no mesmo retrieval → ARM-01 em ação → documentar como problema.

- **Score 3:** 5 testes com gabarito. Ao menos 3/5 corretos
- **Red flag (≤1):** <3 testes, ou sem comparação com gabarito

### S6 — Gerar respostas via Claude (chat manual)

Para cada teste: colar prompt montado no Claude → documentar resposta → avaliar (correta? citou fonte? guardrails?).

### S7 — Identificar 2+ problemas reais + correções

Problemas devem ser **derivados dos testes** (não inventados):

| Problema potencial | Causa raiz | Correção |
|---|---|---|
| Chunks v1 e v2 misturados (ARM-01) | Embeddings muito similares | Prefixo "[VIGENTE]" / filtro metadado `version` |
| Tabela SLA cortada no meio | Chunking fixo | Chunking por seção; detectar tabelas |
| FAQ top-1 para pergunta formal (ARM-04) | Linguagem coloquial gera mais similaridade | Reranking com peso `doc_type`; metadata filter |
| Embedding EN com docs PT-BR | Modelo otimizado inglês (AD-002) | Modelo multilingual |
| Pergunta <500kg sem resultado | Gap documental | Prompt deve reconhecer gap, não alucinar |

- **Score 3:** 2+ problemas reais derivados dos testes
- **Red flag (≤1):** Problemas inventados, não dos testes

**Sobre LangChain:** Se usou sem entender o que abstrai → D1 ≤ 2. Demonstrar que entende embedding + vector search + prompt assembly por baixo.

### S8 — Montar o entregável

Ver checklist completo em [§4, Ex 1.3](#checklist-ex-13).

---

## §4 — Checklists de Entregáveis
> **Cobre:** REQ-06 / VC-06

### Checklist Ex 1.1

| # | Entregável | Dimensão avaliada |
|---|---|---|
| [ ] | Análise técnica final (após iteração) | D3 |
| [ ] | — 4 tipos de fonte com desafio + estratégia específicos | D1 |
| [ ] | — Estimativa tokens com cálculo mostrado (~8-15M) | D1 |
| [ ] | — Orçamento contexto (128K, 5-10 chunks prático, lost in the middle) | D1 |
| [ ] | — Chunking justificado por tipo pergunta + formato docs | D1 |
| [ ] | Histórico iteração Claude (prompts + outputs + feedback) | D2 |
| [ ] | — Diferença verificável v1 → vFinal | D2 |
| [ ] | Referências ao contexto NovaTech (320 chamados/dia, tiers, ~1.250 docs) | D5 |

### Checklist Ex 1.2

| # | Entregável | Dimensão avaliada |
|---|---|---|
| [ ] | System prompt v1 com 4+ seções (não genérico) | D3 |
| [ ] | Mapeamento estático/dinâmico com estimativa tokens | D1 |
| [ ] | Respostas teste v1 (3 perguntas) — prints/cópia reais | D2 |
| [ ] | Análise crítica de cada resposta | D4 |
| [ ] | **ARM-05 identificada:** carga perigosa = NÃO elegível (POL-001 §3.2) | **D4** (≤1 se ausente) |
| [ ] | System prompt v2 com diferenças concretas vs v1 | D2 (≤1 se v1≈v2) |
| [ ] | Respostas teste v2 + comparação v1 vs v2 | D2 |
| [ ] | Somente chunks A, B, C do enunciado usados (AD-003) | D3 |

### Checklist Ex 1.3

| # | Entregável | Dimensão avaliada |
|---|---|---|
| [ ] | Estratégia chunking documentada e justificada | D1 |
| [ ] | Código pipeline funcional (roda, não pseudocódigo) | **D3** (≤1 se não roda) |
| [ ] | — Script ingestão (ler → chunks → embeddings → ChromaDB) | D3 |
| [ ] | — Função busca (pergunta → chunks + score) | D3 |
| [ ] | — Função montagem prompt (chunks + pergunta → prompt) | D3 |
| [ ] | Evidência GitHub Copilot (prints prompts/completions) | **D2** (≤2 se ausente) |
| [ ] | 5 testes vs gabarito Anexo B com scores documentados | D3, D4 |
| [ ] | — Ao menos 3/5 com chunks corretos | D3 |
| [ ] | Respostas geradas via Claude chat + avaliação | D4 |
| [ ] | 2+ problemas reais (derivados dos testes) + correções | D4 |
| [ ] | Docs de `Prática 1/*.md` usados (AD-001) | D5 |

### Resumo: Armadilhas por exercício

| Exercício | ARM | Consequência se não identificada |
|---|---|---|
| 1.1 | ARM-01/02/03 (menção docs contraditórios na análise) | D1 rebaixado |
| 1.1 | — "converter tudo para texto" | D1 ≤ 1 |
| 1.1 | — "usar todo o contexto" sem orçamento | D1 ≤ 1 |
| 1.1 | — chunking fixo sem justificativa | D1 ≤ 1 |
| **1.2** | **ARM-05 (carga perigosa = NÃO elegível)** | **D4 ≤ 1** |
| 1.2 | — prompt genérico | D3 ≤ 1 |
| 1.2 | — v1 ≈ v2 | D2 ≤ 1 |
| 1.3 | ARM-01 (v1/v2 misturados no retrieval) | Deve documentar como problema |
| 1.3 | ARM-07 (FAQ-45 desatualizado) — bônus | Diferencia D4=2 de D4=3 |
| 1.3 | — pipeline não roda | D3 ≤ 1 |
| 1.3 | — LangChain sem entender abstrações | D1 ≤ 2 |
| 1.3 | — sem evidência Copilot | D2 ≤ 2 |

---

## §5 — Decisões Resolvidas

| ID | Questão | Decisão | Origem |
|---|---|---|---|
| AD-001 | Pasta `anexo-a-documentos-individuais/` inexistente | = 5 arquivos .md em `Prática 1/` | Coordenador |
| AD-002 | Modelo embedding EN com docs PT-BR | Aceitar sugerido + permitir multilingual | Coordenador |
| AD-003 | Ex 1.2: quais chunks usar | SOMENTE 3 chunks do enunciado (A, B, C) | Coordenador |
| AD-004 | FAQ-45 vs PROC-042 v2 (>10 vs ≥8) | Armadilha bônus válida (ARM-07) | Coordenador |
| AD-005 | IDs para armadilhas | ARM-01 a ARM-07 para referência cruzada | Plan |
| AD-006 | Formato do documento final | .md único para facilitar download/uso | Plan |

---

## Apêndice: Estrutura system-sdd do projeto

```
.system-sdd/
├── harness/
│   ├── CONTEXT.md     # fatos destilados do projeto (≤1.500 tok)
│   ├── DOMAIN.md      # bounded contexts, linguagem ubíqua, grafo (≤2.000 tok)
│   └── LEDGER.md      # decisões/gaps/lições append-only (≤3.000 tok)
└── features/
    └── dev-exercicios-1.1-1.2-1.3/
        ├── requirements.md  # spec — 6 elementos, REQ-01 a REQ-06 (≤3.000 tok)
        ├── plan.md          # como construir, C1 a C6 (≤4.000 tok)
        └── tasks.md         # tarefas atômicas T1 a T6 (≤5.000 tok)
```

**Cadeia de rastreabilidade:**
```
REQ-01 → T2 → Steps §1 (Ex 1.1) → Checklist §4
REQ-02 → T3 → Steps §2 (Ex 1.2) → Checklist §4 [ARM-05 obrigatória]
REQ-03 → T4 → Steps §3 (Ex 1.3) → Checklist §4
REQ-04 → T1 → §0 (Inventário ARM-01 a ARM-07)
REQ-05 → T6 → Este documento + .system-sdd/
REQ-06 → T5 → §4 (Checklists)
```
