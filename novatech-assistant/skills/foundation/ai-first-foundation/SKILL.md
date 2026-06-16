# SKILL: ai-first-foundation

## Contexto
Skill Foundation para padronizar geração de código e artefatos no projeto NovaTech Assistant.

## Regras prescritivas
1. Sempre respeitar estrutura de diretórios definida no Anexo C.
2. Em endpoints, validar entrada/saída com Zod e separar orquestração de lógica de negócio.
3. Usar logger estruturado (`pino`) e nunca `console.log`.
4. Evitar `any` e casts inseguros (`as any`, `as unknown as`).
5. Em respostas RAG, incluir origem (`source_document`) e fallback explícito quando não houver cobertura.

## DO / DON'T

### DO
```ts
import { z } from "zod";
import { logger } from "../../shared/logger";

const QuerySchema = z.object({
  question: z.string().min(3)
});

export function validateQuery(input: unknown) {
  const parsed = QuerySchema.safeParse(input);
  if (!parsed.success) {
    logger.warn({ issues: parsed.error.issues }, "Invalid query payload");
    return { ok: false as const };
  }
  return { ok: true as const, data: parsed.data };
}
```

### DON'T
```ts
export function validateQuery(input: any) {
  if (!input.question) {
    console.log("invalid");
    return null;
  }
  return input;
}
```

## Anti-padrões que o Copilot tende a gerar
- Handler grande com validação, integração externa e formatação tudo no mesmo arquivo.
- Uso de `console.log` para erros operacionais.
- Resposta de sucesso sem `source_document`.
- Tratamento de erro genérico sem tipo de domínio.
- Critérios de aceite vagos em specs/tasks ("deve funcionar").
