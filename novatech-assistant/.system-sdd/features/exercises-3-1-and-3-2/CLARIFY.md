# CLARIFY — Perguntas Pré-Plan (v9)

## Protocolo
Este documento registra clarificações necessárias **antes** do plano técnico. Cada pergunta é respondida e a resposta é registrada aqui, atualizando a spec se necessário.

## Perguntas por Categoria

### FUNCIONAL (2 perguntas)

#### F-001: Qual exatamente será a "mensagem padrão" retornada quando guardrail rejeita?

**Context:** REQ-002 e REQ-003 falam em "substituída por mensagem padrão segura", mas não especificam qual.

**Options:**
- [ ] A) Resposta genérica: "Desculpe, não consegui responder com segurança. Por favor, escale para o supervisor (ramal 4500)."
- [X] B) Resposta específica por guardrail: 
  - Guardrail 1 (source_document): "Desculpe, não tenho a fonte desta resposta. Escale para o supervisor."
  - Guardrail 2 (carga perigosa): "Cargas perigosas têm regras especiais. Entre em contato com Gestão de Riscos (ramal 4500)."
- [ ] C) Deixa o chamado da fase 4 decidir (agora retorna erro estruturado)
- [ ] Outro: [specificar]

**Minha recomendação:** B — resposta específica é mais útil para o atendente entender por que foi rejeitado, sem expor detalhes técnicos.

**RESPOSTA (humano):** B

---

#### F-002: O guardrail 2 (carga perigosa + devolução) deve também verificar variações linguísticas ou apenas o padrão exato?

**Context:** REQ-003 diz "menciona 'carga perigosa' junto com 'devolução'", mas há variações: "perigosa", "classe 1-6", "explosivo", "tóxico", "devolve", "retorno", etc.

**Options:**
- [ ] A) Padrão exato: busca "carga perigosa" E "devolução" (case-insensitive)
- [X] B) Padrão + alguns aliases: ("perigosa" | "classe 1" | "classe 2" | ... | "classe 6") AND ("devol" | "retorno")
- [ ] C) Fuzzy matching com similaridade > 0.9
- [X] D) Lista configurável (whitelist de padrões, versionada)
- [ ] Outro: [specificar]

**Minha recomendação:** B + D (pattern matching com aliases, configurável em arquivo externo para facilitar manutenção).

**RESPOSTA (humano):** B + D

---

### NFRs (2 perguntas)

#### N-001: Qual é o SLA esperado para response-validator (latência máxima)?

**Context:** REQ-005 menciona "< 50ms", mas é esse o alvo?

**Options:**
- [X] A) < 50ms (resposta instant, UI fica fluida)
- [ ] B) < 200ms (aceitável, não cria gargalo visível)
- [ ] C) < 1s (pode ser assíncrono, ok para escalação)
- [ ] D) Sem SLA especificado (otimizar depois)
- [ ] Outro: [specificar]

**Minha recomendação:** A — response-validator é determinístico, Zod.parse() é fast, regex é fast. Deve rodar em < 50ms.

**RESPOSTA (humano):** A

---

#### N-002: Qual é a taxa de rejeição aceitável (baseline)?

**Context:** REQ-001 diz "target < 2%", mas é baseado em benchmarks ou estimativa?

**Options:**
- [ ] A) < 2% (muito agressivo, implica que 98% do tempo o modelo entrega estrutura válida)
- [ ] B) < 5% (realista para alucinações + problemas de parsing)
- [ ] C) < 10% (conservador, implica que há muito retrabalho)
- [X] D) Variar por guardrail (G1 source_document: < 3%, G2 carga perigosa: < 1%)
- [ ] Outro: [specificar]

**Minha recomendação:** D — guardrails têm riscos diferentes. source_document pode falhar por alucinação. Carga perigosa é crítica, target < 1%.

**RESPOSTA (humano):** D

---

### INTEGRAÇÕES (1 pergunta)

#### I-001: Response-validator precisa retornar audit log em tempo real ou é ok buffer + flush periódico?

**Context:** VC-006 e VC-005 mencionam "registra em audit", mas não especificam frequência.

**Options:**
- [ ] A) Síncrono: cada guardrail registra no audit imediatamente
- [ ] B) Buffer: acumula rejeições em memória, faz flush a cada 100 itens ou 30s
- [ ] C) Assíncrono com queue: escreve em fila (ex: Azure Service Bus), outro consumer processa
- [ ] D) Mock só para exercício (não precisa persistir de verdade)
- [X] Outro: [Se for possível usar o "B" para o exercício usar, se não usar o "A"]

**Minha recomendação:** A + D — para o exercício, logging síncrono é ok. Em produção seria B ou C.

**RESPOSTA (humano):** Outro (preferir B para o exercício; usar A se B não for viável)

---

### EDGE CASES & AMBIGUIDADES (1 pergunta)

#### E-001: Feedback-handler deve processar apenas atributos pré-definidos ou aceitar extras dinamicamente?

**Context:** Exercício 3.2 envolve code review de feedback-handler. AGENTS.md não diz explicitamente.

**Options:**
- [X] A) Validar contra schema Zod rigoroso (rejeita campos extras)
- [ ] B) Aceitar campos extras, ignorar (permissivo)
- [ ] C) Aceitar campos extras, logar warning (compromisso)
- [ ] Outro: [specificar]

**Minha recomendação:** A — Zod schema com strict validation (não aceita extras). Força contrato bem-definido.

**RESPOSTA (humano):** A

---

## Resumo de Respostas

- F-001: **B** (mensagem específica por guardrail)
- F-002: **B + D** (aliases + lista configurável)
- N-001: **A** (SLA < 50ms)
- N-002: **D** (taxa de rejeição por guardrail)
- I-001: **B preferencial**, com fallback para **A**
- E-001: **A** (schema estrito, sem campos extras)

## Decisões Consolidadas para EXECUTE

1. Mensagem de fallback será diferenciada por tipo de rejeição.
2. Guardrail de carga perigosa usará aliases e lista configurável.
3. Audit log seguirá modo buffer quando viável; fallback síncrono se necessário.
4. Validação de payload será estrita com Zod `.strict()`.

**Status:** ✅ CLARIFY COMPLETED
