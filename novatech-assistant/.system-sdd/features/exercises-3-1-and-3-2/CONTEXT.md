# CONTEXT — Exercises 3.1 e 3.2 (Desenvolvedor)

## Feature Scope
Fase de Governança e Validação — Papel: DESENVOLVEDOR.
Dois exercícios complementares sobre harness de código e revisão crítica de outputs de IA.

## Cenário & Situação Atual
- Pipeline de ingestão: 847 docs indexados no Azure AI Search
- Query endpoint: POST → busca chunks → respostas com citação de fonte
- Bot Teams: staging, 5 atendentes-piloto
- Problema: 12% das respostas incorretas (alucinação, chunk errado, doc desatualizado)
- Respostas são texto livre — não há garantia de `source_document` sempre preenchido

## Delta sobre o projeto
Especificamente para estes exercícios:
- Novo módulo: `response-validator.ts` em `/src/services/`
- Uso de **Structured Outputs** (JSON com schema Zod validado)
- Dois guardrails determinísticos codificados e verificáveis
- Revisão crítica de código gerado pelo Copilot (feedback-handler.ts)
- Foco em HITL (Human-in-the-Loop) e verificações programáticas

## Constraints
- TypeScript strict mode (do AGENTS.md)
- Zod para validação de input (do AGENTS.md)
- Nunca usar `console.log` — usar `pino` para logging
- Nunca logar dados pessoais (e-mail, nome)
- Imports estáticos no topo (nunca `require` dinâmico)
- Nenhum `as any` sem validação
- Schema Zod rejeita campos extras (discriminatedUnion ou strict validation)

## Guardrails a Implementar
1. **Campo obrigatório source_document**: Toda resposta DEVE conter `source_document`. Se não tiver, rejeita e substitui por mensagem padrão.
2. **Negativa de "carga perigosa + devolução"**: Se resposta menciona "carga perigosa" junto com "devolução", DEVE conter a negativa (não é possível devolver). Se afirmar que é possível, bloqueia a resposta.

## Success Criteria
- ✅ Schema Zod válido e usa structured output corretamente
- ✅ Response-validator aplica 2 guardrails efetivamente
- ✅ Código reescrito segue AGENTS.md (sem `as any`, pino logging, Zod validation)
- ✅ Code review identifica problemas reais
- ✅ Distinção prompt (probabilístico) vs código (determinístico) clara

## Timeline
- Exercício 3.1: schema + response-validator + code review
- Exercício 3.2: revisão do feedback-handler + reescrita

## Related Specs
- POL-001 (Política de Devolução) — define exceção de carga perigosa
- AGENTS.md — regras de codificação
- Annexo A (NovaTech docs) — fonte de verdade
