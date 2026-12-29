from pathlib import Path

from langchain_core.documents import Document
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaLLM
from langchain_text_splitters import RecursiveCharacterTextSplitter


BASE_DIR = Path(__file__).resolve().parent
DOCUMENTS_DIR = BASE_DIR / "rag_documents"
INDEX_DIR = BASE_DIR / "faiss_index"

MODEL_NAME = "qwen2.5:3b"
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"


class GameScopeRAG:
    """Local retrieval-augmented assistant for GameScope knowledge documents."""

    def __init__(self):
        self.llm = OllamaLLM(model=MODEL_NAME, temperature=0.2)
        self.embeddings = HuggingFaceEmbeddings(
            model_name=EMBEDDING_MODEL,
            model_kwargs={"device": "cpu"},
            encode_kwargs={"normalize_embeddings": True},
        )
        self.vector_store = self._load_or_create_vector_store()

    def _load_or_create_vector_store(self):
        DOCUMENTS_DIR.mkdir(parents=True, exist_ok=True)

        # Load text files directly to avoid DirectoryLoader silently returning
        # empty documents when a file path or loader configuration is incorrect.
        documents = []
        for file_path in sorted(DOCUMENTS_DIR.glob("*.txt")):
            try:
                content = file_path.read_text(encoding="utf-8-sig").strip()
            except UnicodeDecodeError:
                content = file_path.read_text(encoding="utf-8", errors="ignore").strip()

            if content:
                documents.append(
                    Document(
                        page_content=content,
                        metadata={"source": str(file_path)},
                    )
                )

        if not documents:
            found_files = [p.name for p in DOCUMENTS_DIR.iterdir() if p.is_file()]
            raise RuntimeError(
                "No readable, non-empty .txt knowledge files found in "
                f"{DOCUMENTS_DIR}. Files found: {found_files}. "
                "Check that gamescope_guide.txt is inside backend/rag_documents "
                "and contains text."
            )

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=120,
        )
        chunks = splitter.split_documents(documents)
        if not chunks:
            raise RuntimeError(
                "The knowledge text was loaded but produced no chunks. "
                "Check that the .txt file contains normal readable text."
            )

        # Rebuild the local index from the current text files.
        INDEX_DIR.mkdir(parents=True, exist_ok=True)
        store = FAISS.from_documents(chunks, self.embeddings)
        store.save_local(str(INDEX_DIR))
        return store

    def ask(self, question: str) -> dict:
        question = question.strip()
        if not question:
            raise ValueError("Please enter a question.")

        total_vectors = int(self.vector_store.index.ntotal)
        if total_vectors < 1:
            raise RuntimeError("The GameScope knowledge index is empty.")

        matches = self.vector_store.similarity_search(
            question,
            k=min(4, total_vectors),
        )
        if not matches:
            raise RuntimeError("No matching knowledge passages were retrieved.")

        context_parts = []
        sources = []
        for document in matches:
            source_name = Path(
                document.metadata.get("source", "Unknown source")
            ).name
            context_parts.append(
                f"Source: {source_name}\n{document.page_content}"
            )
            if source_name not in sources:
                sources.append(source_name)

        context = "\n\n---\n\n".join(context_parts)
        prompt = f"""You are GameScope AI, an assistant for a video game market intelligence project.

Answer the user's question using only the supplied context.
If the context does not contain enough information, clearly say that the GameScope knowledge documents do not provide that information.
Do not invent sales figures, rankings, facts, or sources.
Keep the answer clear and easy to understand.
Mention that historical sales do not guarantee future performance when discussing market forecasts.

KNOWLEDGE CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:"""

        answer = self.llm.invoke(prompt)
        return {
            "answer": answer.strip() if isinstance(answer, str) else str(answer).strip(),
            "sources": sources,
        }
