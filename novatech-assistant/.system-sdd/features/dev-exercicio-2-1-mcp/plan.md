# Dev Exercício 2.1 — Plan
**Spec:** requirements.md  ·  **Atualizado:** 2026-06-16

## Abordagem
Materializar o entregável em três frentes: (1) mapeamento e justificativas, (2) configuração MCP com escopo mínimo, (3) evidência e segurança operacional. A execução prática dos servers fica para próxima etapa.

## Componentes
| ID | Componente | Onde | Cobre | BC | Sensor |
|---|---|---|---|---|---|
| C21-1 | Documento de mapeamento MCP | `docs/runbooks/dev-ex2-1-mapeamento-mcp.md` | REQ-21-01 | BC-Governanca-AI | VC-21-01 |
| C21-2 | Configuração MCP final | `.mcp/mcp.json` | REQ-21-02 | BC-Governanca-AI | VC-21-02 |
| C21-3 | Roteiro de evidências | `docs/runbooks/dev-ex2-1-evidencias-mcp.md` | REQ-21-03 | BC-Governanca-AI | VC-21-03 |
| C21-4 | Riscos e mitigação | `docs/runbooks/dev-ex2-1-mapeamento-mcp.md` | REQ-21-04 | BC-Governanca-AI | VC-21-04 |

## Riscos
- Escopo excessivo no filesystem server -> vazamento de segredos.
- Evidência não rastreável -> perda de auditabilidade.

## Ordem
C21-1 -> C21-2 -> C21-3 -> C21-4
