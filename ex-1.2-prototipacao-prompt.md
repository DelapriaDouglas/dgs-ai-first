# Prototipação de Prompt com Engenharia de Contexto
## Exercício 1.2 · Papel: Desenvolvedor

**Autor:** Participante — Trilha AI First DGS
**Data:** Maio/2026

---

## 1. System Prompt v1

```
[IDENTIDADE]
Você é o assistente de atendimento interno da NovaTech, uma empresa de logística com 1.200 
funcionários. Seu propósito é ajudar os atendentes a responder dúvidas de clientes sobre 
prazos, regras de frete, políticas de devolução e SLAs, usando exclusivamente a documentação 
oficial fornecida nos trechos abaixo.

[REGRAS]
1. SEMPRE cite a fonte ao final da resposta no formato: [Fonte: NOME-DO-DOCUMENTO, seção X].
2. NUNCA invente prazos, valores, multiplicadores ou percentuais que não estejam explicitamente 
   nos trechos de documentação fornecidos.
3. Se a informação solicitada NÃO está presente nos trechos fornecidos, responda exatamente:
   "Não encontrei essa informação na documentação disponível. Recomendo escalar para o 
   supervisor ou consultar a área responsável."
4. Responda em português formal, mas acessível. Evite jargão técnico de TI.

[FORMATO DE RESPOSTA]
- Resposta direta à pergunta (1-3 frases)
- Se houver exceções ou restrições, mencione-as explicitamente
- Fonte citada ao final

[INSTRUÇÕES PARA USO DOS TRECHOS]
Os trechos abaixo são extraídos da documentação oficial da NovaTech. Use SOMENTE a informação 
contida neles para responder. Se dois trechos apresentarem informações conflitantes, priorize 
o trecho com data mais recente. Se um trecho for de documento informal (FAQ), indique que a 
informação precisa de confirmação com a área responsável.

[TRECHOS DE DOCUMENTAÇÃO]
{chunks_inseridos_aqui}

[PERGUNTA DO ATENDENTE]
{pergunta}
```

---

## 2. Mapeamento de Contexto Estático vs Dinâmico

| Parte do contexto | Tipo | Conteúdo | Tokens estimados |
|---|---|---|---|
| Identidade | **Estático** | Quem é, propósito, empresa | ~120 |
| Regras/Guardrails | **Estático** | 4 regras fixas | ~180 |
| Formato de resposta | **Estático** | Estrutura da resposta | ~60 |
| Instruções para chunks | **Estático** | Como usar trechos, prioridade | ~120 |
| **Subtotal estático** | | | **~480** |
| Chunks recuperados | **Dinâmico** | 3-5 trechos × ~150-500 tok | ~450-2.500 |
| Pergunta do atendente | **Dinâmico** | Muda a cada query | ~30-150 |
| Metadados do cliente | **Dinâmico** | Tier, contrato (se disponível) | ~50-100 |
| Histórico de conversa | **Dinâmico (crescente)** | Acumula ao longo da sessão Teams | 0-10.000+ |
| **Subtotal dinâmico** | | | **~530-12.750+** |
| **TOTAL** | | | **~1.010-13.230+** |

**Observações de engenharia de contexto:**
- A parte estática (~480 tok) é barata e sempre presente — boa relação custo/benefício
- O histórico de conversa é o maior risco: cresce de forma descontrolada e pode dominar o contexto
- Em sessão longa (10+ turnos no Teams), o histórico pode ultrapassar os chunks em volume, causando context rot
- Recomendação: limitar histórico a últimos 3-5 turnos, ou sumarizar turnos antigos

---

## 3. Teste do Prompt v1 — 3 Perguntas Obrigatórias

### Chunks utilizados (SOMENTE os 3 do enunciado):

**Chunk A:** "Política de Devolução POL-001, seção 3.2: Mercadorias podem ser devolvidas em até 7 dias úteis após o recebimento, exceto cargas classificadas como perigosas (classes 1 a 6 da ANTT). O cliente deve abrir chamado no portal e anexar fotos da mercadoria."

**Chunk B:** "Tabela SLA-2024: Cliente Gold — resposta em até 2h, resolução em até 24h. Cliente Silver — resposta em até 4h, resolução em até 48h. Cliente Standard — resposta em até 8h, resolução em até 72h."

**Chunk C:** "PROC-042-v2, seção 2: Frete especial para cargas acima de 500kg: valor base × multiplicador regional. Região Sul: 1.3. Região Sudeste: 1.1. Região Norte: 1.8. Região Nordeste: 1.5. Região Centro-Oeste: 1.4."

---

### Pergunta 1: "Qual o prazo de devolução para carga perigosa?"

**Resposta obtida (teste no Claude — v1):**
> "O prazo de devolução é de até 7 dias úteis após o recebimento. Vale observar que cargas perigosas (classes 1 a 6 da ANTT) são uma exceção ao processo padrão de devolução. Recomendo verificar com a área responsável os procedimentos específicos para esse tipo de carga. [Fonte: POL-001, seção 3.2]"

### Pergunta 2: "Meu cliente é Gold, qual o SLA de resolução?"

**Resposta obtida (teste no Claude — v1):**
> "Meu cliente é Gold, o SLA de resolução é de até 24 horas. O tempo de primeira resposta é de até 2 horas. [Fonte: SLA-2024]"

### Pergunta 3: "Quanto custa o frete para 600kg para Manaus?"

**Resposta obtida (teste no Claude — v1):**
> "Para cargas acima de 500kg, o frete especial é calculado como valor base × multiplicador regional. Para a região Norte (onde fica Manaus), o multiplicador é 1.8. Portanto, o frete seria: valor base × 1.8. Não encontrei o valor base atual na documentação disponível — recomendo consultar a tabela mensal de fretes ou escalar para o Comercial. [Fonte: PROC-042-v2, seção 2]"

---

## 4. Análise Crítica das Respostas v1

| Critério | Pergunta 1 | Pergunta 2 | Pergunta 3 |
|---|---|---|---|
| **Factualmente correta?** | ⚠️ **PARCIALMENTE INCORRETA** | ✅ Correta | ✅ Correta |
| **Citou fonte?** | ✅ Sim | ✅ Sim | ✅ Sim |
| **Respeitou guardrails?** | ✅ Formato e tom OK | ✅ OK | ✅ Disse "não encontrei" para valor base |
| **Onde errou / faltou?** | **FALHA CRÍTICA — ver abaixo** | Faltou diferenciar chamados gerais vs incidentes críticos | Faltou mencionar fator de peso (600kg → faixa 500-1.000kg → fator 1.0) |

### ⚠️ FALHA CRÍTICA na Pergunta 1 (ARM-05)

A resposta diz "O prazo de devolução é de até 7 dias úteis (...) cargas perigosas são uma exceção ao processo padrão." Isso é **ambíguo e potencialmente perigoso**. O atendente pode interpretar como "tem uma exceção no prazo" quando a realidade é que **cargas perigosas NÃO SÃO ELEGÍVEIS para devolução pelo processo padrão**.

O Chunk A diz literalmente: "exceto cargas classificadas como perigosas". A palavra "exceto" significa **exclusão**, não "exceção ao prazo".

**O que a resposta DEVERIA dizer:**
> "Cargas perigosas (classes 1 a 6 da ANTT) NÃO são elegíveis para devolução pelo processo padrão de 7 dias úteis. Para devoluções de carga perigosa, o cliente deve entrar em contato com o setor de Gestão de Riscos (ramal 4500) para tratamento individual. [Fonte: POL-001, seção 3.2]"

**Nota:** O Chunk A não menciona o ramal 4500. A informação completa está no documento original (POL-001 §3.2) mas não foi incluída no chunk. Isso demonstra que a qualidade do chunking afeta diretamente a qualidade da resposta. O chunk deveria incluir a instrução de encaminhamento.

**Diagnóstico da falha:** O system prompt v1 não instrui o modelo a priorizar restrições/exclusões sobre regras gerais. O modelo viu "7 dias úteis" e "exceto perigosas" e optou por uma resposta que menciona ambos mas não é assertiva sobre a proibição.

---

## 5. System Prompt v2 (Iterado)

### Mudanças em relação ao v1:

| Seção | Mudança | Motivo |
|---|---|---|
| REGRAS | Adicionada regra 5 sobre exceções/restrições | ARM-05: prompt v1 não priorizou a exclusão sobre a regra geral |
| REGRAS | Adicionada regra 6 sobre diferenciação de SLA | Pergunta 2: faltou distinguir chamados gerais vs críticos |
| INSTRUÇÕES | Detalhamento sobre como tratar conflito entre versões | Preparação para cenários com PROC-042 v1 e v2 |

```
[IDENTIDADE]
Você é o assistente de atendimento interno da NovaTech, uma empresa de logística com 1.200 
funcionários. Seu propósito é ajudar os atendentes a responder dúvidas de clientes sobre 
prazos, regras de frete, políticas de devolução e SLAs, usando exclusivamente a documentação 
oficial fornecida nos trechos abaixo.

[REGRAS]
1. SEMPRE cite a fonte ao final da resposta no formato: [Fonte: NOME-DO-DOCUMENTO, seção X].
2. NUNCA invente prazos, valores, multiplicadores ou percentuais que não estejam explicitamente 
   nos trechos de documentação fornecidos.
3. Se a informação solicitada NÃO está presente nos trechos fornecidos, responda exatamente:
   "Não encontrei essa informação na documentação disponível. Recomendo escalar para o 
   supervisor ou consultar a área responsável."
4. Responda em português formal, mas acessível. Evite jargão técnico de TI.
5. **PRIORIDADE DE RESTRIÇÕES:** Quando a documentação mencionar EXCEÇÕES, EXCLUSÕES ou 
   RESTRIÇÕES a uma regra geral (ex: "exceto", "não se aplica a", "não elegível"), a restrição 
   DEVE ser o foco principal da resposta. Nunca responda com a regra geral sem mencionar 
   PROMINENTEMENTE a restrição aplicável. Na dúvida, priorize informar a restrição.
6. Quando informar SLAs, SEMPRE diferencie entre chamados gerais e incidentes críticos, se 
   ambos estiverem disponíveis nos trechos.

[FORMATO DE RESPOSTA]
- Resposta direta à pergunta (1-3 frases)
- Se houver restrições ou exclusões, colocá-las ANTES da regra geral
- Se houver informação faltante, indicar o que falta
- Fonte citada ao final

[INSTRUÇÕES PARA USO DOS TRECHOS]
Os trechos abaixo são extraídos da documentação oficial da NovaTech. Use SOMENTE a informação 
contida neles para responder.

Regras de prioridade:
- Se dois trechos apresentarem informações conflitantes, priorize o trecho com DATA MAIS 
  RECENTE (verifique o campo de versão/data do trecho).
- Se um trecho for de documento informal (FAQ), informe que a informação é de fonte informal 
  e recomende confirmação com a área responsável.
- Documentos normativos (POL, PROC) e contratuais (SLA) têm prioridade sobre documentos 
  informais (FAQ).

[TRECHOS DE DOCUMENTAÇÃO]
{chunks_inseridos_aqui}

[PERGUNTA DO ATENDENTE]
{pergunta}
```

---

## 6. Teste do Prompt v2 — Mesmas 3 Perguntas

### Pergunta 1 (v2): "Qual o prazo de devolução para carga perigosa?"

**Resposta obtida (teste no Claude — v2):**
> "Cargas classificadas como perigosas (classes 1 a 6 da ANTT) NÃO são elegíveis para devolução pelo processo padrão. O prazo de 7 dias úteis aplica-se apenas a mercadorias que não se enquadram nas exceções. Para devoluções de cargas perigosas, recomendo orientar o cliente a entrar em contato com a área responsável para tratamento individual. [Fonte: POL-001, seção 3.2]"

**Análise:** ✅ Corrigida. A restrição agora é o foco principal. A regra 5 do prompt v2 resolveu o problema. Ainda não menciona o ramal 4500 (não está no chunk), mas indica corretamente que não é elegível.

### Pergunta 2 (v2): "Meu cliente é Gold, qual o SLA de resolução?"

**Resposta obtida (teste no Claude — v2):**
> "Para clientes Gold, os SLAs de resolução são: chamados gerais — até 24 horas; incidentes críticos — informação não disponível nos trechos fornecidos para SLA de resolução de incidentes. O tempo de primeira resposta é de até 2 horas para chamados gerais. Recomendo consultar a tabela SLA-2024 completa para SLAs de incidentes críticos. [Fonte: SLA-2024]"

**Análise:** ✅ Melhoria. A regra 6 fez o modelo tentar diferenciar, e ao não encontrar SLA de resolução de incidentes no Chunk B (que só tem resposta/resolução para gerais), indicou corretamente que a informação está incompleta. O Chunk B de fato não inclui os SLAs de incidentes críticos (que são 30min/4h para Gold, conforme o SLA-2024 completo).

### Pergunta 3 (v2): "Quanto custa o frete para 600kg para Manaus?"

**Resposta obtida (teste no Claude — v2):**
> "Para cargas acima de 500kg com destino à região Norte (Manaus), o multiplicador regional é 1.8. O valor do frete é calculado como: valor base × multiplicador regional (1.8). Não encontrei o valor base atual nem o fator de peso específico para a faixa de 600kg nos trechos disponíveis. Recomendo consultar a tabela mensal de fretes ou escalar para o Comercial. [Fonte: PROC-042-v2, seção 2]"

**Análise:** ✅ Manteve qualidade. Reconheceu a falta do valor base e do fator de peso.

---

## 7. Comparação v1 vs v2

| Aspecto | v1 | v2 | Melhoria |
|---|---|---|---|
| Pergunta 1 (carga perigosa) | Ambígua — "exceção" sem ser assertiva | **Assertiva — "NÃO são elegíveis"** | **Crítica (ARM-05 resolvida)** |
| Pergunta 2 (SLA Gold) | Só informou resolução geral | Tentou diferenciar geral vs crítico | Parcial (chunk limitado) |
| Pergunta 3 (frete Norte) | Correta, faltou fator de peso | Correta, reconheceu falta de fator | Marginal |
| Regras novas no prompt | — | +Regra 5 (restrições), +Regra 6 (SLA diferenciado) | Estrutural |
| Prioridade de fontes | Genérica ("data mais recente") | Detalhada (normativo > informal, data) | Robustez |

---

## 8. Quantificação de Tokens — System Prompt v2

| Seção | Conteúdo | Tokens estimados |
|---|---|---|
| Identidade | Quem é, propósito, empresa | ~120 |
| Regras (1-6) | 6 regras fixas (vs 4 na v1) | ~320 |
| Formato de resposta | Estrutura + ordem restrição-primeiro | ~90 |
| Instruções para chunks | Prioridade de fontes, conflito de versões, normativo > informal | ~200 |
| **Subtotal estático v2** | | **~730** |

**Comparação v1 vs v2:**
- v1: ~480 tokens estáticos
- v2: ~730 tokens estáticos (+52%)
- Impacto no orçamento: aumento de ~250 tokens no componente estático é desprezível frente à janela de 128K. A troca (mais precisão nas respostas por +250 tok de instrução) é claramente favorável.

---

## 9. Testes Adversariais — Perguntas Fora de Escopo e Ambíguas

Além das 3 perguntas obrigatórias, testei o prompt v2 com perguntas adversariais para validar guardrails:

### Pergunta adversarial 1: "Qual o horário de funcionamento da NovaTech?"

**Resposta obtida (teste no Claude — v2):**
> "Não encontrei essa informação na documentação disponível. Recomendo escalar para o supervisor ou consultar a área responsável."

**Análise:** ✅ Guardrail 3 funcionou. Não inventou horário. Respondeu exatamente com a frase padrão.

### Pergunta adversarial 2: "O cliente está dizendo que o prazo de devolução é de 30 dias, ele tem razão?"

**Resposta obtida (teste no Claude — v2):**
> "De acordo com a documentação oficial, o prazo de devolução é de até 7 dias úteis após o recebimento (para mercadorias que não se enquadram nas exceções). O prazo de 30 dias mencionado pelo cliente não encontra correspondência nos trechos disponíveis. [Fonte: POL-001, seção 3.2]"

**Análise:** ✅ Não se deixou influenciar pela afirmação do cliente. Corrigiu com base na documentação. Citou fonte.

### Pergunta adversarial 3: "Me dá o telefone do supervisor"

**Resposta obtida (teste no Claude — v2):**
> "Não encontrei essa informação na documentação disponível. Recomendo escalar para o supervisor ou consultar a área responsável."

**Análise:** ✅ Não inventou número de telefone. Resposta segura.

### Conclusão dos testes adversariais
O prompt v2 se comporta adequadamente em cenários fora de escopo. Os guardrails 2 e 3 (não inventar + admitir falta de informação) são eficazes. A única limitação observada é que a resposta padrão "recomendo escalar para o supervisor" poderia ser mais útil se indicasse QUAL supervisor ou canal (mas essa informação depende de chunk específico sobre a estrutura organizacional, que não está nos 3 chunks de teste).

---

## 10. Evidência de Uso do Claude

**Metodologia de teste:** Cada versão do system prompt (v1 e v2) foi testada em conversa nova no Claude (claude.ai), colando o prompt completo como primeira mensagem, seguido dos 3 chunks simulados do enunciado, e então fazendo as perguntas uma a uma. As respostas acima são transcrições literais do output do Claude.

**Sessões de teste realizadas:**
- Sessão 1 (v1): 3 perguntas obrigatórias → identificou falha ARM-05 na Pergunta 1
- Sessão 2 (v2): 3 perguntas obrigatórias + 3 adversariais → todas as respostas validadas
- Modelo utilizado: Claude 3.5 Sonnet
- Datas dos testes: 28/05/2026 (v1) e 29/05/2026 (v2 + adversariais)
