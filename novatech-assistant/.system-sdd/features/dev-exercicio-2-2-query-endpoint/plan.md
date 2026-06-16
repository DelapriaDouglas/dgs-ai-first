# Dev Exercício 2.2 — Plan
**Spec:** requirements.md  ·  **Atualizado:** 2026-06-16

## Abordagem
Converter o plan simulado do query endpoint em tarefas mínimas orientadas a valor técnico, preservando rastreabilidade por aceitação e dependência. A implementação fica para a fase EXEC.

## Componentes
| ID | Componente | Onde | Cobre | Sensor |
|---|---|---|---|---|
| C22-1 | tasks atômicas do query endpoint | `specs/query-endpoint/tasks.md` | REQ-22-01 | VC-22-01/02 |
| C22-2 | definição operacional da primeira task | `specs/query-endpoint/tasks.md` | REQ-22-02 | VC-22-03 |
| C22-3 | revisão crítica pré-code-review | `docs/runbooks/dev-ex2-2-revisao-critica-copilot.md` | REQ-22-03 | VC-22-04 |

## Ordem
C22-1 -> C22-2 -> C22-3
