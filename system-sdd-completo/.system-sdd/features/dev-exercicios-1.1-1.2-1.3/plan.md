# Dev Exercícios 1.1, 1.2, 1.3 — Plan
**Spec:** requirements.md  ·  **Atualizado:** 2026-06-02

## Abordagem
Documento .md único com seções hierárquicas: inventário de armadilhas (compartilhado) + 3 blocos de steps (um por exercício) + checklists de entregáveis. Cada step ancora no critério de avaliação (Score 3 / red flag) para que o participante saiba o impacto de cada ação. O documento anterior (sem system-sdd) já continha o conteúdo correto — o retrabalho é estrutural (encaixar na metodologia), não factual.

## Componentes
| ID | Componente | Onde | Cobre | BC |
|---|---|---|---|---|
| C1 | Inventário de armadilhas consolidado | §0 do doc final | REQ-04 | BC-DocNovaTech |
| C2 | Steps Ex 1.1 — Viabilidade Técnica (7 steps) | §1 do doc final | REQ-01 | BC-Viabilidade |
| C3 | Steps Ex 1.2 — Prototipação Prompt (7 steps) | §2 do doc final | REQ-02 | BC-PromptEng |
| C4 | Steps Ex 1.3 — Pipeline RAG (8 steps) | §3 do doc final | REQ-03 | BC-Pipeline |
| C5 | Checklists de entregáveis + mapa rubrica | §4 do doc final | REQ-06 | BC-Avaliação |
| C6 | Estrutura system-sdd (cápsulas + artefatos) | `.system-sdd/` | REQ-05 | Transversal |

## Reuso
- Conteúdo factual (armadilhas, steps, cálculos) do documento anterior `task-guide-desenvolvedor-exercicios-1.1-1.2-1.3.md` — reaproveitar e reestruturar
- Templates de `references/templates.md` da skill para formatos de cápsulas
- Mapa de cobertura do Anexo B como gabarito embutido nas tasks do Ex 1.3

## Contratos / integração
- C1 → C2, C3, C4: armadilhas referenciadas por ID (ARM-XX) nos steps, não recopiadas
- C2 → C3: análise de orçamento do Ex 1.1 alimenta mapeamento estático/dinâmico do Ex 1.2
- C3 → C4: system prompt prototipado no Ex 1.2 pode ser reutilizado na montagem de prompt do Ex 1.3
- C5 ← C2, C3, C4: checklists derivados dos steps + ancorados nas dimensões D1-D5

## Riscos
- Documento muito longo perde navegabilidade → mitigar com TOC e IDs estáveis para busca
- Participante pode tratar guia como "receita" e copiar outputs sem pensar → mitigar com notas "o avaliador verifica pensamento próprio, não output colado"

## Decisões registradas
- AD-005: Armadilhas recebem IDs estáveis ARM-01 a ARM-07 para referência cruzada nos steps (evita repetição)
- AD-006: Documento final é um .md único (não múltiplos arquivos) para facilitar download e uso pelo participante

## Ordem (do grafo)
C1 (armadilhas) → C2 (Ex 1.1) → C3 (Ex 1.2) → C4 (Ex 1.3) → C5 (checklists)
C6 (estrutura system-sdd) paralelo — já criado durante o harness init
