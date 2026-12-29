import os
import json
import urllib.error
import urllib.request
from pathlib import Path
from dotenv import load_dotenv
from langchain_core.documents import Document
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")

DOCUMENTS_DIR = BASE_DIR / "rag_documents"
INDEX_DIR = BASE_DIR / "faiss_index"

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")


class GameScopeRAG:
    """LangChain and FAISS retrieval with Groq-generated answers."""

    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")

        if not self.api_key:
            raise RuntimeError(
                "GROQ_API_KEY is missing. Add it to the backend environment."
            )

        self.embeddings = HuggingFaceEmbeddings(
            model_name=EMBEDDING_MODEL,
            model_kwargs={"device": "cpu"},
            encode_kwargs={"normalize_embeddings": True},
        )

        self.vector_store = self._load_or_create_vector_store()

    def _load_or_create_vector_store(self):
        DOCUMENTS_DIR.mkdir(parents=True, exist_ok=True)

        documents = []

        for file_path in sorted(DOCUMENTS_DIR.glob("*.txt")):
            try:
                content = file_path.read_text(
                    encoding="utf-8-sig"
                ).strip()
            except UnicodeDecodeError:
                content = file_path.read_text(
                    encoding="utf-8",
                    errors="ignore",
                ).strip()

            if content:
                documents.append(
                    Document(
                        page_content=content,
                        metadata={"source": file_path.name},
                    )
                )

        if not documents:
            raise RuntimeError(
                f"No readable, non-empty .txt knowledge files found "
                f"in {DOCUMENTS_DIR}."
            )

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=120,
        )

        chunks = splitter.split_documents(documents)

        if not chunks:
            raise RuntimeError(
                "Knowledge documents were loaded but produced no chunks."
            )

        INDEX_DIR.mkdir(parents=True, exist_ok=True)

        store = FAISS.from_documents(
            chunks,
            self.embeddings,
        )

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
            return {
                "answer": (
                    "I couldn't find relevant information in the "
                    "GameScope knowledge documents."
                ),
                "sources": [],
            }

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

        payload = {
            "model": GROQ_MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "You are GameScope AI, an assistant for a video "
                        "game market intelligence project. Answer using "
                        "only the provided knowledge context. If the "
                        "context is insufficient, clearly say so. "
                        "Do not invent sales figures, rankings, facts, "
                        "or sources. Keep answers clear and easy to "
                        "understand. Mention that historical sales do "
                        "not guarantee future performance when discussing "
                        "market forecasts."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        f"KNOWLEDGE CONTEXT:\n{context}\n\n"
                        f"USER QUESTION:\n{question}"
                    ),
                },
            ],
            "temperature": 0.2,
            "max_tokens": 700,
        }

        request = urllib.request.Request(
            GROQ_API_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.api_key}",
                "User-Agent": "GameScope/1.0",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(
                request,
                timeout=60,
            ) as response:
                result = json.loads(
                    response.read().decode("utf-8")
                )

        except urllib.error.HTTPError as error:
            body = error.read().decode(
                "utf-8",
                errors="replace",
            )

            raise RuntimeError(
                f"Groq API returned HTTP {error.code}: {body}"
            ) from error

        except urllib.error.URLError as error:
            raise RuntimeError(
                f"Could not connect to Groq API: {error.reason}"
            ) from error

        answer = (
            result.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "")
        )

        if not answer:
            raise RuntimeError("Groq returned an empty response.")

        return {
            "answer": answer.strip(),
            "sources": sources,
        }