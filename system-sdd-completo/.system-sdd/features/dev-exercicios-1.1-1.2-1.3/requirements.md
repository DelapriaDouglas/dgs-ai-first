# Dev Exercícios 1.1, 1.2, 1.3 — Requirements (fonte da verdade)
**Atualizado:** 2026-06-02  ·  **Domínio:** BC-Viabilidade, BC-PromptEng, BC-Pipeline, BC-DocNovaTech, BC-Avaliação

## 1. Outcomes
- **REQ-01**: Guia passo a passo do Ex 1.1 (Viabilidade Técnica) com steps que cobrem os 4 blocos obrigatórios (tipos de fonte, tokens, orçamento contexto, chunking) + iteração com Claude, ancorado nos critérios Score 3 e red flags da rubrica.
- **REQ-02**: Guia passo a passo do Ex 1.2 (Prototipação de Prompt) com steps que cobrem system prompt estruturado, mapeamento estático/dinâmico, teste das 3 perguntas obrigatórias, identificação da armadilha POL-001 §3.2 (carga perigosa), e iteração v1→v2 com diferença concreta.
- **REQ-03**: Guia passo a passo do Ex 1.3 (Pipeline RAG) com steps que cobrem estratégia chunking justificada, pipeline funcional (ingestão→busca→prompt), 5 testes vs gabarito Anexo B, geração de resposta via Claude chat, e 2+ problemas reais com correções.
- **REQ-04**: Inventário completo de armadilhas mapeadas da documentação NovaTech, cruzando Anexo A (contradições/gaps) + Anexo B (armadilhas para avaliação) + rubrica do desenvolvedor, com impacto por exercício.
- **REQ-05**: Todos os artefatos seguem a estrutura system-sdd (CONTEXT.md, DOMAIN.md, LEDGER.md, requirements.md, plan.md, tasks.md) com IDs estáveis e rastreabilidade REQ→Task→Verificação.
- **REQ-06**: Checklist de entregáveis por exercício com vínculo ao que a rubrica exige, para que o participante saiba exatamente o que entregar e o que é avaliado.

## 2. Scope boundaries
**Dentro:**
- Steps detalhados dos exercícios 1.1, 1.2, 1.3 do papel Desenvolvedor
- Armadilhas e pegadinhas extraídas dos docs (não inventadas)
- Checklists de entregáveis por exercício
- Critérios de avaliação (Score 3 vs red flag) por bloco
- Decisões do coordenador (AD-001 a AD-004) incorporadas

**Fora (explícito):**
| Item | Motivo |
|---|---|
| Exercícios de outros papéis (DM, PS, TL, QA) | Escopo definido pelo solicitante |
| Cenários 2 e 3 | Ainda em versão preliminar |
| Implementação real do código do pipeline | O guia orienta; quem implementa é o participante |
| Conteúdo gerado pelo Claude nos testes | O guia define o que testar; o output varia por sessão |

## 3. Constraints
- Nenhuma regra inventada — tudo extraído dos arquivos do repo (CONTEXT)
- Limites de token das cápsulas system-sdd (CONTEXT ≤1.500, DOMAIN ≤2.000, etc.)
- Entregável final deve ser um arquivo .md navegável e autocontido (AD-001, AD-002, AD-003, AD-004 já incorporados)

## 4. Prior decisions
- AD-001: Pasta docs = `Prática 1/*.md` (ver LEDGER)
- AD-002: Modelo embedding aceita alternativa multilingual (ver LEDGER)
- AD-003: Ex 1.2 usa somente chunks do enunciado (ver LEDGER)
- AD-004: FAQ-45 vs PROC-042 v2 = armadilha bônus (ver LEDGER)

## 5. Task breakdown (esqueleto)
- T1: Criar inventário consolidado de armadilhas → REQ-04
- T2: Montar steps Ex 1.1 (Viabilidade) → REQ-01
- T3: Montar steps Ex 1.2 (Prompt) → REQ-02
- T4: Montar steps Ex 1.3 (Pipeline RAG) → REQ-03
- T5: Montar checklists de entregáveis por exercício → REQ-06
- T6: Compilar documento final .md com estrutura system-sdd → REQ-05

## 6. Verification criteria
| ID | Critério (QUANDO / ENTÃO / DEVE) | Cobre |
|---|---|---|
| VC-01 | QUANDO o participante segue os steps do Ex 1.1 ENTÃO o entregável DEVE cobrir os 4 blocos (fontes, tokens, orçamento, chunking) com cálculos e justificativas | REQ-01 |
| VC-02 | QUANDO o participante segue os steps do Ex 1.2 ENTÃO DEVE identificar que carga perigosa NÃO é elegível para devolução (armadilha obrigatória) | REQ-02 |
| VC-03 | QUANDO o participante segue os steps do Ex 1.3 ENTÃO o pipeline DEVE rodar (ingerir, buscar, retornar chunks) e ao menos 3/5 testes devem retornar chunks corretos vs gabarito | REQ-03 |
| VC-04 | QUANDO se compara o inventário de armadilhas com Anexo A §"Notas" + Anexo B §"Armadilhas" ENTÃO todas as armadilhas documentadas DEVEM estar mapeadas no guia | REQ-04 |
| VC-05 | QUANDO se inspeciona a estrutura de arquivos ENTÃO DEVEM existir CONTEXT.md, DOMAIN.md, LEDGER.md, requirements.md, plan.md, tasks.md com IDs estáveis e referências cruzadas | REQ-05 |
| VC-06 | QUANDO o participante consulta o checklist de um exercício ENTÃO cada item DEVE apontar para o critério da rubrica que ele satisfaz (D1-D5) | REQ-06 |

## Rastreabilidade
| REQ | BC | Fase | Status |
|---|---|---|---|
| REQ-01 | BC-Viabilidade | Plan | Pendente |
| REQ-02 | BC-PromptEng | Plan | Pendente |
| REQ-03 | BC-Pipeline | Plan | Pendente |
| REQ-04 | BC-DocNovaTech | Plan | Pendente |
| REQ-05 | Transversal | Plan | Pendente |
| REQ-06 | BC-Avaliação | Plan | Pendente |
