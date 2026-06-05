# Análise de Viabilidade Técnica — Assistente IA NovaTech
## Exercício 1.1 · Papel: Desenvolvedor

**Autor:** [participante]
**Data:** [data]
**Contexto:** Análise solicitada pelo Tech Lead para avaliar viabilidade do assistente RAG considerando a documentação da NovaTech e o impacto do gerenciamento de contexto.

---

## 1. Desafios por Tipo de Fonte

### 1.1 PDFs com tabelas complexas (~800 docs, SharePoint)

**Desafio:** Os PDFs do SharePoint contêm tabelas com 15+ colunas (tabelas de frete com multiplicadores regionais, tabelas de SLA por tier). Parsers tradicionais (PyPDF2, pdfplumber) frequentemente falham com células mescladas, cabeçalhos multi-linha e formatação complexa. Quando convertidas para texto plano, a relação coluna-valor se perde — por exemplo, a tabela de multiplicadores do PROC-042-v2 (Sul: 1.3, Sudeste: 1.1, Norte: 1.8) pode virar texto corrido onde "1.3" se desvincula de "Sul".

**Impacto na qualidade:** Se o chunk contém uma tabela mal-extraída, o LLM pode associar multiplicadores à região errada, gerando cálculos de frete incorretos. Considerando que regras de frete representam 25% das consultas dos atendentes, isso afetaria ~1 em cada 4 chamados.

**Estratégia de tratamento:**
- Usar Azure Document Intelligence (Form Recognizer) ou Camelot para extração estruturada de tabelas, preservando relação cabeçalho-valor
- Converter tabelas para formato markdown antes da indexação (mantém estrutura legível para o LLM)
- No chunking, tratar cada tabela como unidade atômica — nunca cortar uma tabela no meio de um chunk
- Validar extração manualmente em uma amostra de ~50 PDFs (6% da base) antes de processar o lote completo

### 1.2 PDFs escaneados (~15% da base, ~120 docs)

**Desafio:** Documentos escaneados requerem OCR antes de qualquer processamento textual. A qualidade do OCR degrada significativamente com imagens de baixa resolução, carimbos sobrepostos ao texto, anotações manuscritas em margens, e documentos mais antigos com papel amarelado/manchado.

**Impacto na qualidade:** Erros de OCR propagam para toda a cadeia: texto errado → embedding errado → retrieval errado → resposta errada. Um "7" lido como "1" num prazo muda completamente a informação. Como ~15% da base é escaneada, há risco de que chunks com erros de OCR "contaminem" respostas mesmo quando o retrieval seleciona os documentos corretos.

**Estratégia de tratamento:**
- Pré-processamento com Azure AI Document Intelligence (OCR + layout), que tem taxa de acerto superior a parsers genéricos para documentos corporativos
- Pipeline de qualidade: score de confiança por página; páginas com confiança < 85% vão para revisão humana
- Metadado `ocr_confidence` em cada chunk para que o LLM possa sinalizar "esta informação vem de documento escaneado — confirme com a fonte original"
- Prioridade de migração: solicitar à NovaTech que substitua escaneados críticos (POL, PROC) por versões digitais nativas

### 1.3 Wiki Confluence (~400 páginas)

**Desafio:** O Confluence utiliza macros customizadas (tabelas dinâmicas, expand/collapse, status labels) que não são extraídas por parsers HTML padrão. Links internos entre páginas criam dependências de contexto — uma página pode dizer "conforme o procedimento descrito em [link]" sem repetir o conteúdo. A navegação contextual (breadcrumbs, sidebars, "veja também") polui o texto extraído.

**Impacto na qualidade:** Se um chunk do Confluence referencia outra página por link sem incluir o conteúdo, o LLM fica com informação incompleta. Macros expand/collapse podem ocultar informação crítica que o parser não extrai. Breadcrumbs e menus de navegação viram ruído nos embeddings, reduzindo a precisão do retrieval.

**Estratégia de tratamento:**
- Usar a API REST do Confluence (endpoint `/rest/api/content/{id}?expand=body.storage`) para extrair o HTML renderizado, não o código-fonte das macros
- Pré-processamento: remover nav, sidebar, breadcrumbs, footer antes de gerar texto
- Para links internos: resolver referências cruzadas no momento da ingestão, adicionando metadado `related_docs` ao chunk (permitindo retrieval encadeado)
- Atualização semanal sincronizada com o ciclo do Confluence (wiki é atualizada semanalmente pela TI/Comercial)

### 1.4 Planilhas com fórmulas (~50 XLSX, pasta de rede)

**Desafio:** Planilhas contêm fórmulas interdependentes (ex: tabela de frete-base onde o valor de uma célula depende de 3 outras). Extrair apenas valores estáticos perde o contexto da lógica de cálculo. Extrair fórmulas gera texto incompreensível para embeddings (`=VLOOKUP(B2,$D$1:$E$50,2,FALSE)*1.15`). Planilhas atualizadas mensalmente — o assistente precisa refletir o mês vigente.

**Impacto na qualidade:** Se a tabela mensal de fretes-base é atualizada mas o pipeline usa a versão do mês anterior, todos os cálculos de frete estarão defasados. Considerando que o Comercial atualiza mensalmente, há uma janela de risco de até 30 dias.

**Estratégia de tratamento:**
- Renderizar a planilha em formato tabular (markdown ou CSV) com valores calculados, não fórmulas
- Adicionar metadado `reference_month` e `last_updated` a cada chunk derivado de planilha
- Pipeline de re-ingestão mensal automatizado (cronjob) sincronizado com o calendário de atualização do Comercial
- Para lógica de cálculo complexa: documentar a regra em texto natural num chunk separado (ex: "O frete-base da região X é calculado como: [fórmula em linguagem natural]")

### 1.5 Estratégia de Re-ingestão e Atualização Incremental

A base documental não é estática — 3 áreas atualizam conteúdo em ciclos distintos. A estratégia de re-ingestão deve refletir isso:

| Fonte | Ciclo de atualização | Estratégia de re-ingestão | Mecanismo |
|---|---|---|---|
| SharePoint (PDFs) | Mensal (Operações, Compliance) | **Delta sync:** monitorar campo `lastModified` via Microsoft Graph API. Re-processar apenas docs alterados desde última ingestão. | Azure Function + Graph API webhook |
| Confluence (Wiki) | Semanal (TI, Comercial) | **Delta sync:** usar endpoint `/rest/api/content?expand=history.lastUpdated&start=0` com filtro por data. Re-ingerir páginas atualizadas. | Scheduled job semanal |
| Pasta de rede (XLSX) | Mensal (Comercial) | **Full re-index:** planilhas são poucas (~50), re-ingerir todas mensalmente é barato. Validar `reference_month` para evitar sobreposição. | Cronjob mensal |

**Pipeline de atualização:**
1. **Detect:** Webhook/poll detecta documento novo ou alterado
2. **Extract:** Re-processar documento (OCR se necessário, extração de tabelas)
3. **Chunk:** Gerar novos chunks com metadados atualizados
4. **Replace:** Deletar chunks antigos do mesmo `source + section` no vector store, inserir novos (upsert semântico)
5. **Validate:** Rodar subset dos 5 testes de gabarito para verificar que o retrieval não degradou
6. **Log:** Registrar ingestão com timestamp, docs processados, chunks gerados/removidos

**Risco de stale data:** Sem delta sync, há janela de até 30 dias (planilhas) ou 7 dias (wiki) onde o assistente responde com dados desatualizados. Para documentos críticos (POL, PROC), considerar trigger manual de re-ingestão imediata quando a área publicadora notifica atualização.

---

## 2. Estimativa de Tokens da Base Documental

### Premissas
- Regra prática: ~0.75 palavras por token → 1 palavra ≈ 1.33 tokens
- Valores médios do enunciado: PDFs ~10 pgs/doc, wiki ~1.500 palavras/pg, planilhas variável
- Para PDFs corporativos com tabelas, cabeçalhos e parágrafos densos, a média de ~400 palavras/pg é mais realista que ~250 (que se aplica a PDFs com muitas imagens/gráficos). Usamos 400 como cenário provável e 250 como piso.

### Cálculo

| Fonte | Qtde | Palavras estimadas (400 pal/pg) | Tokens (×1.33) |
|---|---|---|---|
| PDFs SharePoint | ~800 docs × 10 pgs × 400 palavras/pg | ~3.200.000 | ~4.256.000 |
| Wiki Confluence | ~400 pgs × 1.500 palavras/pg | ~600.000 | ~798.000 |
| Planilhas XLSX | ~50 × ~1.000 palavras (renderizadas) | ~50.000 | ~66.500 |
| **Subtotal (conteúdo bruto)** | | **~3.850.000** | **~5.121.000** |

### Overhead adicional
| Item | Fator | Tokens |
|---|---|---|
| Metadados por chunk (fonte, seção, versão, data) | ~50 tok/chunk × ~8.000 chunks estimados | ~400.000 |
| Overlap de chunking (10-20%) | ~15% médio sobre bruto | ~768.000 |
| Formatação markdown/tabelas | ~10% sobre bruto | ~512.000 |
| Versionamento (docs com múltiplas versões ativas) | ~20% dos docs com 2+ versões | ~1.024.000 |
| Redundância SharePoint ↔ Confluence | ~10% de conteúdo duplicado entre fontes | ~512.000 |
| **Total estimado com overhead** | | **~8.337.000** |

### Análise de sensibilidade

| Cenário | Palavras/pg PDF | Total estimado (tokens) |
|---|---|---|
| Conservador (docs com muitas imagens) | 250 | ~5,5M |
| Provável (docs corporativos padrão) | 400 | ~8,3M |
| Pessimista (docs densos + OCR verboso) | 500 | ~11M |

### Conclusão
A base total está na faixa de **8M a 11M tokens** de conteúdo indexável no cenário provável. Considerando variações nas premissas (documentos mais densos, OCR gerando texto extra, macros Confluence expandidas, múltiplas versões ativas), um intervalo de **8M a 15M tokens** é razoável para o planejamento de capacidade.

Nota: a análise do Tech Lead estimou ~12M tokens — dentro da nossa faixa provável-pessimista. A diferença entre o cenário conservador (5,5M) e o pessimista (11M) reforça a importância de validar a premissa de palavras/pg com uma amostra real de ~50 PDFs antes de dimensionar a infraestrutura.

### Estimativa de custo por query (Azure OpenAI GPT-4o)

| Componente | Tokens/query | Custo unitário (Azure GPT-4o) | Custo/query |
|---|---|---|---|
| Input: system prompt + chunks (5-10) + pergunta | ~5.000 | $0.005/1K input tokens | ~$0.025 |
| Output: resposta do assistente | ~300 | $0.015/1K output tokens | ~$0.0045 |
| **Total por query** | | | **~$0.03** |

| Métrica | Valor |
|---|---|
| Chamados/dia com consulta (320 × 60%) | ~192 |
| Custo diário estimado | ~$5.76 |
| Custo mensal estimado (22 dias úteis) | ~$127 |
| Custo anual estimado | ~$1.520 |

**Nota:** Custo de embedding (ingestão) é one-time + re-ingestão periódica, estimado em ~$2-5/mês com `text-embedding-ada-002`. O custo total de Azure AI Search (hosting do índice) é separado e depende do tier escolhido (~$250/mês para Basic).

---

## 3. Análise de Orçamento de Contexto

### Parâmetros do modelo
- Modelo alvo: GPT-4o (Azure OpenAI)
- Janela de contexto: **128.000 tokens**
- System prompt + instruções: ~2.000 tokens (estimado)
- Contexto útil por query: 128.000 − 2.000 = **~126.000 tokens disponíveis**

### Limite teórico vs prático

| Abordagem | Chunks (~500 tok cada) | Tokens de contexto | Problema |
|---|---|---|---|
| Máximo teórico | ~252 | ~126.000 | Lost in the middle: informação no meio de contextos longos é menos processada. Atenção do modelo se concentra no início e fim. |
| Prático recomendado | **5-10** | **2.500-5.000** | Balanço: cobertura suficiente para perguntas multi-domínio sem diluir atenção |

### Composição real do contexto por query

O contexto que o LLM recebe não é apenas chunks. A composição completa:

| Componente | Tipo | Tokens estimados |
|---|---|---|
| System prompt (identidade, guardrails, formato) | Estático | ~800-1.200 |
| Instruções para uso de chunks | Estático | ~200-400 |
| Chunks recuperados (5-10 × ~500) | Dinâmico | ~2.500-5.000 |
| Metadados do cliente (tier, contrato) | Dinâmico | ~100-200 |
| Pergunta do usuário | Dinâmico | ~50-150 |
| Histórico de conversa (sessão Teams) | Dinâmico, **crescente** | 0 a 10.000+ |
| **Total por query (sem histórico)** | | **~3.650-6.950** |
| **Total com histórico longo** | | **até ~17.000+** |

### Riscos de contexto identificados

**Context rot em sessões longas:** O bot no Teams mantém sessão. Após múltiplas perguntas, o histórico acumula e compete com os chunks por atenção. Na 5ª ou 6ª pergunta, o modelo pode começar a responder com base no histórico da conversa (que contém respostas anteriores, potencialmente com erros) em vez de com base nos chunks novos.

**Mitigação:** Limitar o histórico a N turnos (ex: últimos 3), ou implementar sumarização do histórico (comprimir turnos antigos em um resumo curto). Monitorar qualidade da resposta por posição na sessão.

**Lost in the middle:** Estudo de Liu et al. (2023) demonstrou que LLMs prestam mais atenção ao início e ao fim do contexto. Se o chunk mais relevante é o 5º de 10, a resposta pode ser inferior à mesma pergunta com o chunk na posição 1.

**Mitigação:** Reranking pós-retrieval (reordenar chunks por relevância antes de injetar no prompt). Colocar chunks mais relevantes no início do bloco de contexto.

---

## 4. Recomendação de Estratégia de Chunking

### Estratégia: Chunking semântico por seção, com tratamento especial para tabelas

**Justificativa por tipo de pergunta dos atendentes:**

| Tipo de pergunta (frequência) | Tipo de informação | Implicação para chunking |
|---|---|---|
| Prazos de entrega (35%) | Valores específicos com condições | Chunks precisos, com a condição junto do valor |
| Regras de frete (25%) | Tabelas de multiplicadores, faixas de peso | Tabelas inteiras num chunk; fórmulas junto dos parâmetros |
| Política de devolução (20%) | Regras + exceções + procedimentos | Regra e exceção no MESMO chunk (senão o LLM pode responder com a regra sem ver a exceção — risco concreto com POL-001 §3.1 e §3.2) |
| Outros (20%) | Variado | Chunks autocontidos |

### Parâmetros recomendados

| Parâmetro | Valor | Justificativa |
|---|---|---|
| Tamanho alvo | 400-600 tokens | Precisão no retrieval sem perder contexto semântico |
| Overlap | 50-100 tokens (~15%) | Protege informação em fronteiras de seção |
| Unidade de corte | Seção/heading (##, ###) | Docs NovaTech são estruturados por seções numeradas; preserva coesão |
| Tratamento de tabelas | Tabela inteira = 1 chunk | Nunca cortar tabela; se > 600 tok, tabela vira chunk independente |
| Metadados | source, section, version, date, doc_type | Permite filtrar por versão (resolve ARM-01: PROC-042 v1 vs v2) |

### Cuidados específicos para o NovaTech

1. **PROC-042 vs PROC-042-v2:** As duas versões devem ter metadado `version` distinto. O system prompt deve instruir o LLM a priorizar a versão mais recente. No retrieval, considerar filtro por `version = latest` ou reranking que penaliza versões antigas.

2. **POL-001 §3.1 + §3.2:** A regra geral (7 dias úteis) e a exceção (cargas perigosas NÃO elegíveis) devem estar no **mesmo chunk ou em chunks adjacentes** com alto overlap. Se ficarem em chunks separados e o retrieval trouxer só §3.1, o atendente recebe informação incompleta e potencialmente perigosa.

3. **FAQ-Atendimento:** Chunks do FAQ devem ter `doc_type: informal` para que o LLM possa ponderar que essa fonte não é oficialmente validada.

---

## 5. Iteração com o Claude

### Feedback solicitado
> "Revise esta análise: identifique pontos fracos, estimativas otimistas, ou riscos que não foram considerados."

### Pontos levantados pelo Claude (incorporados)
1. **A estimativa de tokens não incluía overhead de metadados e overlap** → Adicionada seção "Overhead adicional" no cálculo (§2), elevando de ~3.5M para ~4.5-5M.
2. **Faltava tratar o risco de POL-001 §3.1 e §3.2 ficarem em chunks separados** → Adicionado como cuidado específico na estratégia de chunking (§4).
3. **Não mencionava o tempo de ingestão inicial** → Reconhecido: a ingestão de ~1.250 documentos com OCR e extração de tabelas pode levar dias, não horas. Planejamento do cronograma de 3 meses deve alocar a primeira semana exclusivamente para ingestão + validação.
4. **A análise de context rot era genérica** → Expandida com cenário concreto: "na 5ª pergunta da sessão Teams, o modelo pode repetir informação do histórico em vez dos chunks novos" (§3).
5. **Faltava considerar o impacto de documentos que referenciam outros** → POL-001 menciona PROC-088 (Interceptação de Carga), que não está na base. O assistente pode receber perguntas sobre interceptação e não ter contexto. Registrar como gap documentado.

### Evidência de iteração
- v1: análise com 4 blocos, estimativa de 3.5M tokens, sem overhead, sem menção a POL-001 §3.1/3.2
- vFinal: overhead incluído (4.5-5M), cuidados específicos NovaTech, context rot expandido, tempo de ingestão reconhecido
