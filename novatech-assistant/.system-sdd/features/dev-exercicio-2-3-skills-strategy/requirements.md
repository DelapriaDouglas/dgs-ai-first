# Dev Exercício 2.3 — Requirements
**Atualizado:** 2026-06-16  ·  **Domínio:** BC-Governanca-AI

## 1. Outcomes
- **REQ-23-01:** Árvore de skills coerente com o projeto foi definida.
- **REQ-23-02:** Mapeamento de criação/consumo envolve múltiplos papéis.
- **REQ-23-03:** SKILL.md Foundation contém regras prescritivas, exemplos DO/DON'T e anti-padrões úteis.

## 2. Scope boundaries
**Dentro:** estratégia de skills e criação da skill Foundation principal.  
**Fora:** implementação de todas as skills Domain/Artifact neste momento.

**NÃO deve:**
- Não criar skill sem caso real de uso no projeto.
- Não produzir SKILL.md abstrato sem exemplo de código.

## 3. Constraints
- Seguir estrutura `skills/foundation`, `skills/domain`, `skills/artifact`.
- Incluir frequência estimada de uso por skill.

## 4. Prior decisions
- AD-dev23-001, AD-dev23-002, AD-dev23-003.

## 5. Task breakdown
- TSK-23-01 construir árvore e mapeamento.
- TSK-23-02 criar SKILL.md Foundation.

## 6. Verification criteria
| ID | Critério | Cobre | Sensor |
|---|---|---|---|
| VC-23-01 | QUANDO revisar a árvore ENTÃO ela DEVE refletir artefatos recorrentes do cenário | REQ-23-01 | [C] revisão documental |
| VC-23-02 | QUANDO revisar mapeamento ENTÃO DEVE haver criação/consumo por múltiplos papéis | REQ-23-02 | [C] checklist |
| VC-23-03 | QUANDO revisar SKILL.md ENTÃO DEVE conter DO/DON'T com código e anti-padrões acionáveis | REQ-23-03 | [C] revisão documental |
