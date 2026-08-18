"""
src/rag_pipeline.py
Retrieval-Augmented Generation (RAG) pipeline module.
Handles text splitting with LangChain, embedding generation with Sentence Transformers,
FAISS vector storage, and semantic top-k retrieval.
"""

from typing import List, Dict, Any, Optional, Tuple
import numpy as np
from langchain.text_splitter import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer
import faiss


class MedicalRAGPipeline:
    """
    Manages document chunking, dense vector embeddings with SentenceTransformers,
    and semantic search via FAISS index.
    """

    def __init__(
        self,
        model_name: str = "all-MiniLM-L6-v2",
        chunk_size: int = 450,
        chunk_overlap: int = 80,
    ):
        """
        Initialize the RAG pipeline.
        
        Args:
            model_name: HuggingFace sentence-transformers model identifier.
            chunk_size: Target token/character length of each text chunk.
            chunk_overlap: Overlapping characters to preserve context across chunk boundaries.
        """
        self.model_name = model_name
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        
        # Initialize text splitter tailored for clinical and laboratory reports
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap,
            separators=[
                "\n--- Page",
                "\n\n",
                "\n",
                ". ",
                "; ",
                ", ",
                " "
            ],
            length_function=len,
        )
        
        # Lazy-loaded SentenceTransformer model
        self._embedding_model: Optional[SentenceTransformer] = None
        
        # Vector index and chunk storage
        self.index: Optional[faiss.IndexFlatIP] = None
        self.chunks: List[Dict[str, Any]] = []
        self.report_metadata: Dict[str, Any] = {}

    @property
    def embedding_model(self) -> SentenceTransformer:
        """Lazy load the sentence transformer model to conserve resources."""
        if self._embedding_model is None:
            self._embedding_model = SentenceTransformer(self.model_name)
        return self._embedding_model

    def build_vector_store(self, document_text: str, metadata: Optional[Dict[str, Any]] = None) -> int:
        """
        Chunk document text, compute sentence embeddings, and build the FAISS index.
        
        Args:
            document_text: Cleaned text extracted from the medical report.
            metadata: Optional report metadata (filename, page count, etc.).
            
        Returns:
            Number of chunks indexed in the FAISS vector database.
        """
        if not document_text or not document_text.strip():
            raise ValueError("Document text cannot be empty for vector indexing.")

        self.report_metadata = metadata or {}
        
        # 1. Split text into manageable medical chunks
        raw_chunks = self.text_splitter.split_text(document_text)
        if not raw_chunks:
            raise ValueError("Could not create text chunks from the document.")

        self.chunks = []
        chunk_texts = []
        
        for idx, text in enumerate(raw_chunks):
            chunk_data = {
                "id": idx,
                "text": text.strip(),
                "char_length": len(text.strip()),
                "source_file": self.report_metadata.get("filename", "medical_report.pdf"),
            }
            self.chunks.append(chunk_data)
            chunk_texts.append(text.strip())

        # 2. Generate embeddings with SentenceTransformer
        embeddings = self.embedding_model.encode(
            chunk_texts,
            show_progress_bar=False,
            convert_to_numpy=True,
            normalize_embeddings=True  # Normalizing enables Inner Product (Cosine Similarity)
        )

        # 3. Initialize and populate FAISS index
        dimension = embeddings.shape[1]
        self.index = faiss.IndexFlatIP(dimension)
        self.index.add(embeddings.astype(np.float32))

        return len(self.chunks)

    def retrieve(self, query: str, top_k: int = 4, score_threshold: float = 0.25) -> List[Dict[str, Any]]:
        """
        Perform semantic similarity search over the indexed medical chunks.
        
        Args:
            query: User's medical inquiry.
            top_k: Maximum number of relevant chunks to retrieve.
            score_threshold: Minimum cosine similarity score threshold (0 to 1).
            
        Returns:
            List of matching chunk dictionaries with 'text', 'score', and 'id'.
        """
        if self.index is None or not self.chunks:
            return []

        # Encode query
        query_vector = self.embedding_model.encode(
            [query],
            convert_to_numpy=True,
            normalize_embeddings=True
        ).astype(np.float32)

        # Search FAISS index
        k = min(top_k, len(self.chunks))
        scores, indices = self.index.search(query_vector, k)

        results: List[Dict[str, Any]] = []
        for score, idx in zip(scores[0], indices[0]):
            if idx != -1 and idx < len(self.chunks):
                chunk_item = self.chunks[idx].copy()
                chunk_item["similarity_score"] = float(score)
                # Keep matches that pass minimum threshold
                if float(score) >= score_threshold:
                    results.append(chunk_item)

        # If strict threshold filtered everything out, return top 1 result if score > 0.15
        if not results and len(scores[0]) > 0 and scores[0][0] > 0.15:
            fallback_idx = indices[0][0]
            fallback_item = self.chunks[fallback_idx].copy()
            fallback_item["similarity_score"] = float(scores[0][0])
            results.append(fallback_item)

        return results

    def format_context_for_llm(self, retrieved_chunks: List[Dict[str, Any]]) -> str:
        """
        Format retrieved chunks into structured context for the Gemini prompt.
        
        Args:
            retrieved_chunks: List of chunk dictionaries from retrieve().
            
        Returns:
            Formatted string of context with chunk headers.
        """
        if not retrieved_chunks:
            return "NO_RELEVANT_CONTEXT_FOUND"

        context_parts = []
        for i, chunk in enumerate(retrieved_chunks, 1):
            context_parts.append(
                f"[Report Excerpt #{i} | Relevance: {chunk.get('similarity_score', 0):.2f}]\n{chunk['text']}"
            )

        return "\n\n".join(context_parts)

    def clear(self):
        """Clear indexed vectors and chunks from memory."""
        self.index = None
        self.chunks = []
        self.report_metadata = {}
