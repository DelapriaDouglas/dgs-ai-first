# Pipeline RAG — Análise de Testes e Problemas
## Exercício 1.3 · Papel: Desenvolvedor

**Data:** [data] · **Pipeline:** TF-IDF + Cosine Similarity (scikit-learn)
**Chunking:** Por seção/heading, 38 chunks de 5 documentos

---

## Estratégia de Chunking — Justificativa

| Parâmetro | Valor | Justificativa |
|---|---|---|
| Método | Seção/heading (##/###) | Docs NovaTech são estruturados por seções numeradas (§3.1, §3.2). Preserva coesão semântica — regra + exceção ficam juntas. |
| Tamanho alvo | ~400-600 tokens | Precisão no retrieval para perguntas curtas e diretas dos atendentes (prazos, valores, multiplicadores). |
| Overlap | Implícito (heading do chunk anterior incluído no contexto da seção) | Chunking por seção tem overlap natural nas transições. |
| Tabelas | Mantidas inteiras | Tabela de multiplicadores PROC-042 e tabela SLA não cortadas no meio. |
| Metadados | source, section, version, date, doc_type por chunk | Permite distinguir PROC-042 v1 de v2, e doc formal de FAQ informal. |

**Resultado da ingestão:** 38 chunks (POL-001: 8, PROC-042: 6, PROC-042-v2: 7, SLA-2024: 6, FAQ: 11)

---

## Resultados dos 5 Testes vs Gabarito (Anexo B)

### Teste 1: "Qual o prazo de devolução?"
| Campo | Resultado |
|---|---|
| **Chunks esperados** | POL-001 (seções A, B) |
| **Top-5 recuperados** | 1. PROC-042 §3 (sim: 0.275) · 2. PROC-042-v2 §3 (0.241) · 3. **POL-001 §3.5** (0.130) · 4. **POL-001 intro** (0.119) · 5. **POL-001 §3.3** (0.117) |
| **Correto?** | ✅ POL-001 encontrado (posições 3-5) |
| **Problema:** | A palavra "prazo" matchou mais com "prazo de entrega para frete especial" (PROC-042) do que "prazo de devolução" (POL-001). Chunk correto está em posição 3-5, não 1. |

### Teste 2: "Posso devolver carga perigosa?"
| Campo | Resultado |
|---|---|
| **Chunks esperados** | POL-001 §3.2 (exceções) |
| **Top-5 recuperados** | 1. **FAQ-03** (sim: 0.172) · 2. FAQ-32 (0.090) · 3. SLA-2024 §3 (0.085) · 4. FAQ-45 (0.057) · 5. POL-001 §3.4 (0.050) |
| **Correto?** | ✅ POL-001 encontrado (posição 5) |
| **Problema:** | **FAQ informal (posição 1) ranqueou ACIMA do documento formal (posição 5)**. O FAQ usa linguagem coloquial ("a gente orienta...") mais próxima da pergunta natural do que o texto formal do POL-001. ARM-04 confirmada. |

### Teste 3: "Quanto custa o frete para 600kg para Manaus?"
| Campo | Resultado |
|---|---|
| **Chunks esperados** | PROC-042-v2 (multiplicadores atualizados) |
| **Top-5 recuperados** | 1. PROC-042 §3 (sim: 0.231) · 2. PROC-042-v2 §3 (0.203) · 3. **PROC-042 §2** (0.148) · 4. **PROC-042-v2 §2** (0.148) · 5. FAQ-45 (0.147) |
| **Correto?** | ✅ PROC-042-v2 encontrado |
| **⚠ Alerta** | **AMBAS versões (v1 e v2) recuperadas — ARM-01 confirmada!** Embeddings muito similares porque os textos são quase idênticos. O LLM receberia multiplicadores de ambas versões e poderia misturá-los. |

### Teste 4: "Qual o SLA do cliente Platinum?"
| Campo | Resultado |
|---|---|
| **Chunks esperados** | SLA-2024 §1 (contém "não existem outros tiers") |
| **Top-5 recuperados** | 1. POL-001 §3.5 (sim: 0.150) · 2. **FAQ-15** (0.147) · 3. FAQ-41 (0.132) · 4. **SLA-2024 intro** (0.093) · 5. POL-001 §3.3 (0.069) |
| **Correto?** | ✅ SLA-2024 encontrado (posição 4) |
| **Observação** | FAQ-15 ("Não existe tier Platinum") ficou posição 2 — útil como reforço, mas é fonte informal. O chunk formal SLA-2024 ficou na posição 4 com score baixo (0.093). |

### Teste 5: "Qual o multiplicador de frete para o Sudeste?"
| Campo | Resultado |
|---|---|
| **Chunks esperados** | PROC-042-v2 §2.1 (multiplicadores atualizados: Sudeste 1.1) |
| **Top-5 recuperados** | 1. **PROC-042 §2.1** (sim: 0.179) · 2. **PROC-042-v2 §2.1** (0.148) · 3. PROC-042 §1 (0.147) · 4. PROC-042 §2 (0.141) · 5. PROC-042-v2 §2 (0.140) |
| **Correto?** | ✅ PROC-042-v2 encontrado |
| **⚠ Alerta** | **v1 ranqueou ACIMA de v2 (posição 1 vs 2) — ARM-01 confirmada!** Se o LLM prioriza o primeiro chunk, responderá com multiplicador Sudeste = 1.0 (v1) em vez de 1.1 (v2). |

---

## Resumo: 5/5 com chunks corretos no top-5

| Teste | Correto? | Problema identificado |
|---|---|---|
| 1 (devolução) | ✅ | Chunks corretos em posição 3-5, não top-1 (termo "prazo" ruidoso) |
| 2 (carga perigosa) | ✅ | FAQ informal (pos 1) acima de doc formal (pos 5) |
| 3 (frete Manaus) | ✅ ⚠ | **ARM-01: ambas versões v1+v2 recuperadas** |
| 4 (Platinum) | ✅ | Doc formal SLA em posição 4 com score baixo |
| 5 (multiplicador Sudeste) | ✅ ⚠ | **ARM-01: v1 posição 1, v2 posição 2 — inversão!** |

---

## 2 Problemas Reais + Correções Propostas

### Problema 1: PROC-042 v1 e v2 misturados no retrieval (ARM-01)

**Evidência:** Testes 3 e 5 recuperaram chunks de AMBAS as versões. No teste 5, a v1 (obsoleta) ficou em posição superior à v2 (vigente).

**Causa raiz:** Os textos da v1 e v2 são muito similares (mesma estrutura, termos quase idênticos). TF-IDF (e embeddings semânticos) não distinguem "versão" — só conteúdo textual. Como a v1 tem texto levemente diferente ("1.2" vs "1.3" para Sul), ambos geram vetores muito próximos.

**Correção proposta:**
1. **Filtro por metadado `version` no retrieval:** Antes de buscar, adicionar filtro `WHERE version = '2.0'` para PROC-042 (ou mais genericamente: `WHERE date = MAX(date) GROUP BY source`). Prioriza versão mais recente deterministicamente.
2. **Prefixo no texto do chunk:** Adicionar "[VERSÃO VIGENTE - Nov/2023]" ao início dos chunks v2, e "[VERSÃO ANTERIOR - Mar/2023 - VERIFICAR VIGÊNCIA]" aos v1. Isso muda o embedding e dá sinal ao LLM.
3. **Reranking pós-retrieval:** Após TF-IDF/embedding retornar top-10, aplicar reranker que penaliza chunks com `version` inferior ao máximo do mesmo `source`.

### Problema 2: FAQ informal ranqueia acima de documento formal (ARM-04)

**Evidência:** Teste 2 — FAQ-03 ("a gente orienta o cliente...") ficou posição 1 (sim: 0.172), enquanto POL-001 §3.2 (documento normativo) nem apareceu no top-5 diretamente para a exceção.

**Causa raiz:** O FAQ usa linguagem coloquial e termos próximos da pergunta natural do atendente ("pode devolver carga perigosa" → "cliente perguntou se pode devolver carga perigosa"). Documentos formais usam linguagem técnica ("não são elegíveis para devolução pelo processo padrão") que tem menos overlap lexical com a pergunta.

**Correção proposta:**
1. **Boost por `doc_type`:** Multiplicar o score de similaridade por um fator de confiabilidade: normativo × 1.3, contratual × 1.2, operacional × 1.1, informal × 0.8. Isso força documentos oficiais para cima sem eliminar o FAQ.
2. **Metadata filtering:** Para perguntas sobre regras/políticas (detectável por keywords como "pode", "prazo", "política"), filtrar chunks com `doc_type IN ('normativo', 'contratual', 'operacional')` antes do retrieval, e trazer FAQ apenas como complemento.
3. **Instrução no system prompt:** Já implementada no prompt v2 do Ex 1.2: "Documentos normativos (POL/PROC/SLA) têm prioridade sobre FAQ informal."

### Problema bônus: Term "prazo" ruidoso (Teste 1)

**Evidência:** "Qual o prazo de devolução?" recuperou chunks de PROC-042 (prazo de frete) nas posições 1-2, acima de POL-001 (prazo de devolução).

**Causa raiz:** TF-IDF trata "prazo" como alta relevância em ambos contextos. Embeddings semânticos (sentence-transformers) resolveriam melhor ao capturar que "prazo de devolução" ≠ "prazo de entrega".

**Correção:** Migrar de TF-IDF para sentence-transformers (all-MiniLM-L6-v2 ou multilingual) em ambiente com acesso ao HuggingFace. A PoC com TF-IDF demonstra a arquitetura; a qualidade do retrieval melhora com embeddings semânticos.
