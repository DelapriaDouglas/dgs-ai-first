# LEDGER (append-only)

## RESUME (2026-06-02)
- Feature: Dev Exercícios 1.1, 1.2, 1.3  ·  Última fase ok: EXEC (T6 — compilação)
- Próxima ação: Gate humano — validar documento final
- GAP abertos: nenhum

## Decisões (AD)
- **AD-001** (2026-06-02): Pasta `anexo-a-documentos-individuais/` = 5 arquivos em `Prática 1/`. Motivo: pasta referenciada no enunciado não existe no repo. Trade-off: nenhum.
- **AD-002** (2026-06-02): Modelo embedding: aceitar `all-MiniLM-L6-v2` (sugerido) e alternativa multilingual sem penalidade. Motivo: docs em PT-BR, modelo sugerido é EN-first. Trade-off: multilingual pode ter retrieval levemente melhor mas é mais pesado.
- **AD-003** (2026-06-02): Ex 1.2 usa SOMENTE 3 chunks do enunciado (A, B, C), não chunks do Anexo B. Motivo: decisão do coordenador — escopo do exercício é focado. Trade-off: limita cenários de teste.
- **AD-004** (2026-06-02): FAQ-45 vs PROC-042 v2 (>10 vs ≥8 fretes) = armadilha bônus válida. Motivo: contradição verificável não listada explicitamente no Anexo A. Trade-off: pode ser sutil demais para alguns participantes.
- **AD-005** (2026-06-02): Armadilhas recebem IDs estáveis ARM-01 a ARM-07 para referência cruzada nos steps. Motivo: evita repetição de texto. Trade-off: nenhum.
- **AD-006** (2026-06-02): Documento final é .md único. Motivo: facilitar download e uso pelo participante. Trade-off: arquivo maior.

## Gaps (GAP)
- **GAP-001** (2026-06-02): FAQ-45 contradiz PROC-042 v2 limiar desconto. Impacto: armadilha em retrieval. Status: resolvido → AD-004.
- **GAP-002** (2026-06-02): Pasta inexistente no repo. Impacto: bloqueio ingestão Ex 1.3. Status: resolvido → AD-001.

## Bloqueios (B)
- (nenhum)

## Lições (L)
- **L-001** (2026-06-02): TF-IDF retrieval é sensível a termos genéricos ("prazo") que aparecem em múltiplos domínios → embeddings semânticos resolvem melhor.
- **L-002** (2026-06-02): Chunking por seção funciona bem para docs NovaTech mas não impede ARM-01 (v1 e v2 coexistem no index). Filtro por metadado `version` é necessário.
- **L-003** (2026-06-02): FAQ informal com linguagem coloquial ranqueia acima de docs formais — boost por `doc_type` é necessário para não contaminar respostas críticas.
