# Exercício Dev 2.2 — Revisão crítica (pré-code-review)

> Este documento antecipa os pontos que devem ser inspecionados no código da primeira task quando ela for implementada com Copilot.

## Pontos críticos mínimos
1. **Validação incompleta de contrato**  
   Risco recorrente: Copilot gerar handler aceitando payload parcialmente tipado sem validar `question` de forma robusta.  
   Ajuste esperado: schema Zod único + retorno 400 consistente para input inválido.

2. **Logging fora do padrão do projeto**  
   Risco recorrente: geração com `console.log` em vez de logger estruturado.  
   Ajuste esperado: uso de `src/shared/logger.ts` com metadados de erro/contexto.

3. **Ausência de isolamento de dependências externas**  
   Risco recorrente: chamadas diretas no handler sem camada de serviço, dificultando testes.  
   Ajuste esperado: delegar integração para `src/services/*` e manter handler fino.

4. **Tratamento insuficiente de falhas transitórias Azure**  
   Risco recorrente: sem retry/backoff em completion/search.  
   Ajuste esperado: estratégia de retry configurável e observável.
