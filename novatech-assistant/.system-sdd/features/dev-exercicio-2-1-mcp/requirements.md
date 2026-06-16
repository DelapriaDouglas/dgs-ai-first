# Dev Exercício 2.1 — Requirements
**Atualizado:** 2026-06-16  ·  **Domínio:** BC-Governanca-AI

## 1. Outcomes
- **REQ-21-01:** Existe mapeamento necessidade -> server local com escopo e consumidor definidos.
- **REQ-21-02:** `.mcp/mcp.json` está preenchido com least privilege concreto e válido.
- **REQ-21-03:** Existe roteiro objetivo de evidências de uso real (doc, chunk, git).
- **REQ-21-04:** Existe análise de riscos locais com mitigação acionável.

## 2. Scope boundaries
**Dentro:** mapeamento, configuração MCP, plano de evidência, riscos e mitigação.  
**Fora:** execução de serviços externos, integração Azure real, implementação de feature de produto.

**NÃO deve:**
- Não usar server pago/externo.
- Não conceder filesystem com escopo irrestrito.

## 3. Constraints
- Servidores locais e gratuitos.
- Fontes de negócio tratadas como leitura.
- Estrutura final dentro do repositório atual.

## 4. Prior decisions
- AD-dev21-001, AD-dev21-002, AD-dev21-003 (ver LEDGER).

## 5. Task breakdown (esqueleto)
- T21-01 mapear servers e escopos.
- T21-02 preencher `.mcp/mcp.json`.
- T21-03 preparar evidências.
- T21-04 registrar riscos e mitigação.

## 6. Verification criteria
| ID | Critério | Cobre | Sensor |
|---|---|---|---|
| VC-21-01 | QUANDO revisar o mapeamento ENTÃO cada necessidade DEVE apontar para server local específico com escopo mínimo | REQ-21-01 | [C] revisão documental |
| VC-21-02 | QUANDO validar `.mcp/mcp.json` ENTÃO DEVE existir configuração coerente para filesystem/git/memory/everything | REQ-21-02 | [C] JSON parse + leitura |
| VC-21-03 | QUANDO planejar execução ENTÃO DEVE haver checklist de 3 evidências obrigatórias (doc/chunk/git) | REQ-21-03 | [C] checklist |
| VC-21-04 | QUANDO revisar riscos ENTÃO DEVE haver ao menos 2 riscos locais com mitigação objetiva | REQ-21-04 | [C] revisão documental |
