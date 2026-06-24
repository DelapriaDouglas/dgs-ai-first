# PROJECT CONTEXT
**Atualizado:** 2026-06-16  ·  **Projeto:** novatech-assistant

## Stack
- TypeScript (strict) para backend, bot e shared.
- React no painel web interno.
- Azure Functions v4 (arquitetura alvo).
- Validação com Zod; logging com pino; testes com Vitest.

## Sensores disponíveis
- teste: `npm run test`
- lint: `npm run lint`
- build/type-check: `npm run build`

## Convenções do projeto
- Organização por domínio conforme `src/functions`, `src/services`, `src/pipeline`, `src/bot`, `src/web`, `src/shared`.
- Specs em `specs/<modulo>/{requirements.md,plan.md,tasks.md}`.
- Skills por hierarquia `skills/foundation`, `skills/domain`, `skills/artifact`.
- Commits com Conventional Commits.

## Restrições globais
- Nesta fase, todo trabalho é local (sem remoto, sem serviços pagos/externos).
- Dados de negócio são locais em `docs/novatech/` e `data/retrieval-corpus/`.
- Planejamento deve preceder execução (sem implementação de produção nesta rodada).

## Estrutura principal
- `specs/`: artefatos SDD por módulo.
- `.mcp/`: configuração de servidores MCP.
- `skills/`: padrões reutilizáveis para geração consistente.
- `docs/runbooks/`: decisões operacionais e evidências de exercício.
