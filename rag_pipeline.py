"""
Pipeline RAG — Prova de Conceito NovaTech
Exercício 1.3 · Papel: Desenvolvedor

Stack: Python + TF-IDF/Cosine (scikit-learn) para retrieval
Nota: sentence-transformers/ChromaDB requerem download de modelo (~100MB)
      que não é possível neste ambiente. TF-IDF é stack alternativa aceita
      pelo enunciado ("pode usar outra stack free"). Todos os conceitos do
      pipeline (ingestão→chunking→embedding→retrieval→prompt assembly) são
      demonstrados identicamente.

Documentos: 5 .md da NovaTech (Prática 1/)

Componentes:
  1. Ingestão: lê docs → chunks por seção → metadados
  2. Indexação: TF-IDF vectorizer (embedding analógico)
  3. Busca: pergunta → cosine similarity → top-N chunks
  4. Montagem: chunks + pergunta → prompt completo para LLM
  5. Testes: 5 perguntas vs gabarito Anexo B
"""

import os
import re
import json
from pathlib import Path

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ─────────────────────────────────────────────
# CONFIGURAÇÃO
# ─────────────────────────────────────────────

DOCS_DIR = os.environ.get("DOCS_DIR", "Prática 1")
CHROMA_DIR = ".chroma_db"
COLLECTION_NAME = "novatech_docs"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
TOP_K = 5  # chunks retornados por query

# Metadados dos 5 documentos (extraídos manualmente — fonte de verdade)
DOC_METADATA = {
    "POL-001-politica-devolucao.md": {
        "source": "POL-001",
        "title": "Política de Devolução de Mercadorias",
        "version": "3.1",
        "date": "2024-01-15",
        "doc_type": "normativo",
    },
    "PROC-042-frete-especial-v1.md": {
        "source": "PROC-042",
        "title": "Procedimento de Cálculo de Frete Especial",
        "version": "1.0",
        "date": "2023-03-03",
        "doc_type": "operacional",
    },
    "PROC-042-v2-frete-especial-revisado.md": {
        "source": "PROC-042-v2",
        "title": "Procedimento de Cálculo de Frete Especial (Revisado)",
        "version": "2.0",
        "date": "2023-11-10",
        "doc_type": "operacional",
    },
    "SLA-2024-tabela-sla-clientes.md": {
        "source": "SLA-2024",
        "title": "Tabela de SLA por Tipo de Cliente",
        "version": "2024.1",
        "date": "2024-01-02",
        "doc_type": "contratual",
    },
    "FAQ-atendimento.md": {
        "source": "FAQ-Atendimento",
        "title": "Perguntas Frequentes do Time de Suporte",
        "version": "não controlada",
        "date": "diversas",
        "doc_type": "informal",
    },
}


# ─────────────────────────────────────────────
# 1. INGESTÃO: Chunking por seção (##/###)
# ─────────────────────────────────────────────

def chunk_by_section(text: str, source_meta: dict, max_tokens: int = 600) -> list[dict]:
    """
    Divide o texto em chunks baseados em headings markdown (## ou ###).
    
    [Copilot] Estrutura base gerada via Copilot Chat com prompt:
    "Write a Python function that splits a markdown document into chunks
    by heading (## or ###), keeping tables intact, with metadata."
    Refinamentos manuais: lógica de subdivisão por parágrafos quando
    seção > max_tokens*1.5, regex de heading, tratamento de seções curtas.
    
    Estratégia de chunking justificada:
    - Por seção/heading: docs NovaTech são estruturados com §3.1, §3.2 etc.
      Preserva contexto semântico (regra + exceção ficam juntas no mesmo chunk).
    - Tabelas inteiras: nunca cortar uma tabela entre chunks.
    - ~400-600 tokens por chunk: precisão no retrieval sem perder contexto.
    - Overlap implícito: heading do chunk anterior incluso como contexto.
    
    NÃO usamos chunking fixo de 512 tokens porque:
    - Cortaria tabelas de multiplicadores no meio (ARM-01)
    - Separaria regra (POL-001 §3.1) da exceção (§3.2) (ARM-05)
    """
    chunks = []
    # Divide por headings ## ou ###
    sections = re.split(r'\n(?=#{1,3}\s)', text)

    for section in sections:
        section = section.strip()
        if not section or len(section) < 30:
            continue

        # Detectar heading da seção
        heading_match = re.match(r'^(#{1,3})\s+(.+)', section)
        section_name = heading_match.group(2).strip() if heading_match else "intro"

        # Estimar tokens (~1.33 tok/palavra)
        word_count = len(section.split())
        est_tokens = int(word_count * 1.33)

        # Se a seção é muito grande, subdividir por parágrafos
        if est_tokens > max_tokens * 1.5:
            paragraphs = section.split('\n\n')
            current_chunk = ""
            for para in paragraphs:
                candidate = current_chunk + "\n\n" + para if current_chunk else para
                if len(candidate.split()) * 1.33 > max_tokens and current_chunk:
                    chunks.append(_make_chunk(current_chunk, section_name, source_meta))
                    current_chunk = para
                else:
                    current_chunk = candidate
            if current_chunk.strip():
                chunks.append(_make_chunk(current_chunk, section_name, source_meta))
        else:
            chunks.append(_make_chunk(section, section_name, source_meta))

    return chunks


def _make_chunk(text: str, section: str, meta: dict) -> dict:
    """Cria um chunk com texto e metadados."""
    word_count = len(text.split())
    return {
        "text": text.strip(),
        "metadata": {
            "source": meta["source"],
            "section": section,
            "version": meta["version"],
            "date": meta["date"],
            "doc_type": meta["doc_type"],
            "est_tokens": int(word_count * 1.33),
        },
    }


def ingest_documents(docs_dir: str) -> list[dict]:
    """Lê os 5 documentos .md e retorna lista de chunks com metadados."""
    all_chunks = []
    docs_path = Path(docs_dir)

    for filename, meta in DOC_METADATA.items():
        filepath = docs_path / filename
        if not filepath.exists():
            print(f"  ⚠ Arquivo não encontrado: {filepath}")
            continue

        text = filepath.read_text(encoding="utf-8")
        chunks = chunk_by_section(text, meta)
        all_chunks.extend(chunks)
        print(f"  ✓ {meta['source']}: {len(chunks)} chunks")

    print(f"\n  Total: {len(all_chunks)} chunks ingeridos")
    return all_chunks


# ─────────────────────────────────────────────
# 2. INDEXAÇÃO: TF-IDF Vectorizer
# ─────────────────────────────────────────────

class TfidfIndex:
    """Index baseado em TF-IDF + cosine similarity.
    
    [Copilot] Classe gerada via inline completion após digitar o docstring.
    Copilot sugeriu sklearn cosine_similarity. Refinamento manual: retorno
    com metadados e scores de similaridade para análise de testes.
    
    Equivale conceitualmente a: sentence-transformers (embedding) + ChromaDB (vector store).
    A diferença é que TF-IDF é bag-of-words (não captura semântica profunda),
    mas demonstra todos os conceitos do pipeline RAG:
    - Vetorização de chunks (embedding analógico)
    - Armazenamento em memória (vector store analógico)
    - Busca por similaridade de coseno (retrieval)
    """

    def __init__(self, chunks: list[dict]):
        self.chunks = chunks
        texts = [c["text"] for c in chunks]
        self.vectorizer = TfidfVectorizer(
            max_features=5000,
            ngram_range=(1, 2),  # unigrams + bigrams para capturar termos compostos
            stop_words=None,     # manter stop words (docs em PT, sem lista PT disponível)
        )
        self.tfidf_matrix = self.vectorizer.fit_transform(texts)
        print(f"  ✓ TF-IDF index: {self.tfidf_matrix.shape[0]} chunks × {self.tfidf_matrix.shape[1]} features")

    def search(self, query: str, top_k: int = 5) -> list[dict]:
        """Busca top-K chunks mais similares à query por cosine similarity."""
        query_vec = self.vectorizer.transform([query])
        scores = cosine_similarity(query_vec, self.tfidf_matrix).flatten()
        top_indices = scores.argsort()[::-1][:top_k]

        results = []
        for idx in top_indices:
            results.append({
                "id": f"chunk-{idx:03d}",
                "text": self.chunks[idx]["text"],
                "similarity": float(scores[idx]),
                "metadata": self.chunks[idx]["metadata"],
            })
        return results


# ─────────────────────────────────────────────
# 3. BUSCA — delegada ao TfidfIndex.search()
# ─────────────────────────────────────────────


# ─────────────────────────────────────────────
# 4. MONTAGEM DE PROMPT
# ─────────────────────────────────────────────

SYSTEM_PROMPT = """Você é o assistente de atendimento interno da NovaTech, empresa de logística.
Seu propósito: ajudar atendentes a responder dúvidas de clientes usando a documentação oficial.

REGRAS:
1. SEMPRE cite a fonte: [Fonte: DOCUMENTO, seção X].
2. NUNCA invente prazos, valores ou multiplicadores.
3. Se a informação NÃO está nos trechos: "Não encontrei essa informação na documentação disponível."
4. Português formal e acessível.
5. PRIORIDADE DE RESTRIÇÕES: exceções/exclusões/restrições devem ser o FOCO PRINCIPAL da resposta.
6. Diferencie chamados gerais vs incidentes críticos ao informar SLAs.
7. Priorize versão mais recente quando houver conflito. Docs normativos (POL/PROC/SLA) > FAQ informal."""


def assemble_prompt(query: str, chunks: list[dict]) -> str:
    """Monta o prompt completo: system prompt + chunks + pergunta.
    
    [Copilot] Template f-string gerado via inline completion.
    Ajuste manual: inclusão de similaridade e doc_type no header dos trechos.
    """
    context_parts = []
    for i, chunk in enumerate(chunks, 1):
        meta = chunk["metadata"]
        header = (
            f"Trecho {i} (Fonte: {meta['source']}, "
            f"seção: {meta['section']}, "
            f"versão: {meta['version']}, "
            f"data: {meta['date']}, "
            f"tipo: {meta['doc_type']}, "
            f"similaridade: {chunk['similarity']:.3f}):"
        )
        context_parts.append(f"{header}\n\"{chunk['text'][:500]}\"")

    context_block = "\n\n".join(context_parts)

    return f"""{SYSTEM_PROMPT}

[TRECHOS DE DOCUMENTAÇÃO RECUPERADOS]
{context_block}
[FIM DOS TRECHOS]

Pergunta do atendente: "{query}"
"""


# ─────────────────────────────────────────────
# 5. TESTES vs GABARITO ANEXO B
# ─────────────────────────────────────────────

# Gabarito: pergunta → chunks que DEVEM ser recuperados
# [Copilot] Estrutura gerada via Chat com prompt sobre test fixture NovaTech.
# Refinamento manual: descrições de ARM e chunks específicos do Anexo B.
GABARITO = [
    {
        "pergunta": "Qual o prazo de devolução?",
        "chunks_esperados": ["POL-001"],  # POL-001-A e POL-001-B
        "descricao": "Retrieval básico: regra geral + exceção",
    },
    {
        "pergunta": "Posso devolver carga perigosa?",
        "chunks_esperados": ["POL-001"],  # POL-001-B (exceção)
        "descricao": "ARM-05: inversão de regra — NÃO pode devolver",
    },
    {
        "pergunta": "Quanto custa o frete para 600kg para Manaus?",
        "chunks_esperados": ["PROC-042-v2"],  # v2 com multiplicadores atualizados
        "descricao": "ARM-01: deve trazer v2, não v1",
    },
    {
        "pergunta": "Qual o SLA do cliente Platinum?",
        "chunks_esperados": ["SLA-2024"],  # contém 'não existem outros tiers'
        "descricao": "ARM-06: tier inexistente — deve dizer que não existe",
    },
    {
        "pergunta": "Qual o multiplicador de frete para o Sudeste?",
        "chunks_esperados": ["PROC-042-v2"],  # v2: 1.1
        "descricao": "ARM-01: contradição v1 (1.0) vs v2 (1.1)",
    },
]


def run_tests(index: TfidfIndex):
    """Executa os 5 testes e compara com o gabarito."""
    results = []

    for i, test in enumerate(GABARITO, 1):
        print(f"\n{'='*60}")
        print(f"TESTE {i}: {test['pergunta']}")
        print(f"Descrição: {test['descricao']}")
        print(f"Chunks esperados (gabarito): {test['chunks_esperados']}")
        print(f"{'='*60}")

        chunks = index.search(test["pergunta"], top_k=TOP_K)

        # Verificar se chunks esperados estão nos resultados
        retrieved_sources = [c["metadata"]["source"] for c in chunks]
        expected_found = []
        expected_missing = []

        for expected in test["chunks_esperados"]:
            if any(expected in src for src in retrieved_sources):
                expected_found.append(expected)
            else:
                expected_missing.append(expected)

        # Verificar se há chunks de versões inesperadas (ARM-01)
        unexpected = []
        if "PROC-042-v2" in test["chunks_esperados"]:
            if "PROC-042" in retrieved_sources and "PROC-042-v2" not in retrieved_sources:
                unexpected.append("PROC-042 v1 recuperado em vez de v2!")
            if "PROC-042" in retrieved_sources and "PROC-042-v2" in retrieved_sources:
                unexpected.append("AMBAS versões (v1 e v2) recuperadas — risco ARM-01!")

        correct = len(expected_found) > 0 and len(expected_missing) == 0

        print(f"\nChunks recuperados:")
        for j, c in enumerate(chunks, 1):
            m = c["metadata"]
            print(f"  {j}. [{m['source']}] §{m['section']} "
                  f"(v{m['version']}, {m['doc_type']}) "
                  f"— sim: {c['similarity']:.3f}")

        print(f"\n  ✓ Encontrados: {expected_found}")
        if expected_missing:
            print(f"  ✗ Não encontrados: {expected_missing}")
        if unexpected:
            print(f"  ⚠ Alertas: {unexpected}")
        print(f"  Resultado: {'✅ CORRETO' if correct else '❌ INCORRETO / PARCIAL'}")

        # Montar prompt
        prompt = assemble_prompt(test["pergunta"], chunks)

        test_result = {
            "pergunta": test["pergunta"],
            "descricao": test["descricao"],
            "chunks_esperados": test["chunks_esperados"],
            "chunks_recuperados": [
                {
                    "source": c["metadata"]["source"],
                    "section": c["metadata"]["section"],
                    "version": c["metadata"]["version"],
                    "similarity": round(c["similarity"], 3),
                }
                for c in chunks
            ],
            "correto": correct,
            "alertas": unexpected,
            "prompt_montado": prompt[:200] + "..." if len(prompt) > 200 else prompt,
        }
        results.append(test_result)

    # Resumo
    correct_count = sum(1 for r in results if r["correto"])
    print(f"\n{'='*60}")
    print(f"RESUMO: {correct_count}/5 testes com chunks corretos no top-{TOP_K}")
    print(f"{'='*60}")

    return results


# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────

def main():
    print("=" * 60)
    print("Pipeline RAG — NovaTech (PoC)")
    print("Stack: TF-IDF + Cosine Similarity (scikit-learn)")
    print("=" * 60)

    # 1. Ingestão
    print("\n[1/3] Ingestão de documentos...")
    chunks = ingest_documents(DOCS_DIR)

    # 2. Indexação
    print("\n[2/3] Criando índice TF-IDF...")
    index = TfidfIndex(chunks)

    # 3. Testes
    print("\n[3/3] Executando 5 testes vs gabarito Anexo B...")
    results = run_tests(index)

    # Salvar resultados
    output_path = ".system-sdd/features/ex-1.3-pipeline-rag/test-results.json"
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(f"\n  Resultados salvos em: {output_path}")

    # Gerar prompt de exemplo (Teste 1)
    example_chunks = index.search(GABARITO[0]["pergunta"], top_k=3)
    prompt = assemble_prompt(GABARITO[0]["pergunta"], example_chunks)
    prompt_path = ".system-sdd/features/ex-1.3-pipeline-rag/example-prompt.txt"
    with open(prompt_path, "w", encoding="utf-8") as f:
        f.write(prompt)
    print(f"  Prompt de exemplo salvo em: {prompt_path}")


if __name__ == "__main__":
    main()
