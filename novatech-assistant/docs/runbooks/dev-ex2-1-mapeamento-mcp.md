# Exercício Dev 2.1 — Mapeamento MCP, least privilege e riscos

## 1) Necessidade -> server local
| Necessidade do projeto | Server | Tools/Resources/Prompts esperados | Escopo aplicado | Consumidor principal |
|---|---|---|---|---|
| Ler/escrever código, specs e skills | filesystem | Tools de leitura/escrita de arquivo; resources de conteúdo local | `./src`, `./specs`, `./skills`, `./prompts` | Dev, Tech Lead, agentes de codificação |
| Ler documentação de negócio | filesystem | Resources de docs de negócio | `./docs/novatech` | Dev, Product Specialist, QA |
| Ler corpus de chunks para simular retrieval | filesystem | Resources de chunks | `./data/retrieval-corpus` | Dev, QA |
| Ler histórico, branches e diff | git | Tools de log/diff/branch | repositório local (`.`) | Dev, Tech Lead |
| Memória persistente de decisões e linguagem ubíqua | memory | Resources persistentes de memória | servidor local | Todo o time com agentes |
| Exploração de primitivas MCP | everything | catálogo amplo de tools/resources/prompts | sem diretório | Dev (aprendizado/teste) |

## 2) Justificativa de least privilege
- `filesystem` foi restringido a diretórios necessários ao fluxo do exercício.  
- Fontes de negócio (`docs/novatech`, `data/retrieval-corpus`) entraram como escopo dedicado de leitura documental e não como raiz do repositório.
- `.git`, arquivos de ambiente e demais pastas não necessárias não foram incluídos no `filesystem`.
- Histórico Git foi isolado no server `git`, evitando sobrecarga de permissões no `filesystem`.

## 3) Riscos locais e mitigação
| Risco | Impacto | Mitigação acionável |
|---|---|---|
| Escopo amplo no filesystem expor `.env`/segredos | Vazamento de dados sensíveis para agentes | Manter allowlist estrita de diretórios no `mcp.json`; revisar config em code review |
| Escrita irrestrita por agente em docs de negócio/chunks | Alteração indevida da fonte de verdade | Tratar docs e corpus como fontes referenciais; bloquear alterações por gate humano |
| Execução de server não homologado | Ações inesperadas e baixa auditabilidade | Usar apenas reference servers citados no exercício e registrar versão/comando |

## 4) Checklist de aderência aos critérios de avaliação
- [x] Só servers locais e gratuitos.
- [x] Least privilege concreto com justificativa.
- [x] Riscos locais específicos + mitigação.
- [x] Configuração final refletida em `.mcp/mcp.json`.
