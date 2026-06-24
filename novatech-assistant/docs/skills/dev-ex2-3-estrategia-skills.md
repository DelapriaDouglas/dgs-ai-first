# Exercício Dev 2.3 — Estratégia de Skills do projeto

## Árvore de skills (Foundation -> Domain -> Artifact)

### Foundation
| Skill | Ativação | Cria | Consome | Frequência |
|---|---|---|---|---|
| `ai-first-foundation` | "aplique padrões base do projeto" | Tech Lead + Dev Sênior | Todos os papéis com agentes | Muito alta |
| `typescript-conventions` | "gerar código TS no padrão NovaTech" | Dev Sênior | Devs + Copilot | Alta |
| `error-handling` | "aplicar política de erros" | Tech Lead + QA | Devs + QA | Alta |
| `project-structure` | "organizar arquivo no path correto" | Tech Lead | Devs | Alta |

### Domain
| Skill | Ativação | Cria | Consome | Frequência |
|---|---|---|---|---|
| `azure-functions-endpoint` | "criar endpoint Azure Function" | Dev Sênior | Dev Pleno + Copilot | Alta |
| `azure-ai-search-integration` | "integrar busca semântica" | Dev Sênior | Devs | Média |
| `testing-patterns` | "escrever testes de integração" | QA + Dev | Devs + QA | Alta |
| `react-components` | "gerar componente do painel" | Dev Frontend | Dev Frontend + Copilot | Média |

### Artifact
| Skill | Ativação | Cria | Consome | Frequência |
|---|---|---|---|---|
| `create-rag-endpoint` | "gerar endpoint RAG completo" | Dev Sênior | Dev Pleno + Copilot | Alta |
| `create-integration-test` | "gerar teste integração endpoint" | QA + Dev | QA + Dev | Alta |
| `create-react-card` | "gerar card de resposta no painel" | Dev Frontend | Dev Frontend | Média |
| `create-sdd-spec` | "gerar requirements/plan/tasks no template" | Product Specialist + Tech Lead | Product Specialist + Dev + QA | Alta |

## Regras de manutenção
- Toda skill precisa de owner de conteúdo e owner de revisão.
- Mudança em skill Foundation dispara revisão das Domain/Artifact dependentes.
- Skill sem uso em 2 ciclos de sprint vira candidata a depreciação.
