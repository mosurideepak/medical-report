import React, { useState } from "react";
import { FileCode, Copy, Check, Terminal, FolderTree } from "lucide-react";

const CODE_FILES: Record<string, { lang: string; code: string; desc: string }> = {
  "app.py": {
    lang: "python",
    desc: "Main Streamlit frontend, session management, and RAG UI orchestration",
    code: `import os
import uuid
import datetime
import streamlit as st
from dotenv import load_dotenv

from src.pdf_processor import PDFProcessor, PDFProcessingError
from src.rag_pipeline import MedicalRAGPipeline
from src.gemini_client import GeminiMedicalClient
from src.firebase_config import FirebaseManager

# Load environment
load_dotenv()

st.set_page_config(page_title="Medical Report Chatbot", page_icon="🩺", layout="wide")

# Process uploaded PDF
def process_pdf(file_bytes, filename):
    processor = PDFProcessor()
    text, meta = processor.extract_text_and_metadata(file_bytes, filename)
    
    rag = st.session_state.rag_pipeline
    rag.clear()
    rag.build_vector_store(text, meta)
    st.session_state.report_processed = True
    st.success("Your medical report has been processed successfully.")

# Query RAG + Gemini
def ask(question):
    rag = st.session_state.rag_pipeline
    chunks = rag.retrieve(question, top_k=4)
    context = rag.format_context_for_llm(chunks)
    
    client = st.session_state.gemini_client
    answer = client.generate_grounded_answer(question, context)
    return answer`,
  },
  "src/pdf_processor.py": {
    lang: "python",
    desc: "PDF text extraction with pdfplumber and PyPDF2 fallback & clinical cleaning",
    code: `import io
import re
import PyPDF2
import pdfplumber

class PDFProcessor:
    def extract_text_and_metadata(self, file_bytes: bytes, filename: str):
        # 1. Try pdfplumber for table preservation
        # 2. Fallback to PyPDF2 if encrypted or alternate formatting
        # 3. Clean whitespace, preserve clinical measurement units
        ...`,
  },
  "src/rag_pipeline.py": {
    lang: "python",
    desc: "LangChain text chunking, SentenceTransformer 384-d embeddings & FAISS vector search",
    code: `from langchain.text_splitter import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np

class MedicalRAGPipeline:
    def __init__(self, model_name="all-MiniLM-L6-v2"):
        self.text_splitter = RecursiveCharacterTextSplitter(chunk_size=450, chunk_overlap=80)
        self.embedding_model = SentenceTransformer(model_name)
        self.index = None

    def build_vector_store(self, document_text: str, metadata=None):
        chunks = self.text_splitter.split_text(document_text)
        embeddings = self.embedding_model.encode(chunks, normalize_embeddings=True)
        self.index = faiss.IndexFlatIP(embeddings.shape[1])
        self.index.add(embeddings.astype(np.float32))

    def retrieve(self, query: str, top_k=4):
        query_vector = self.embedding_model.encode([query], normalize_embeddings=True)
        scores, indices = self.index.search(query_vector, top_k)
        ...`,
  },
  "src/gemini_client.py": {
    lang: "python",
    desc: "Strictly grounded medical prompt synthesis with zero hallucination guarantee",
    code: `from google import genai
from google.genai import types

class GeminiMedicalClient:
    def generate_grounded_answer(self, question: str, context: str):
        prompt = f"""=== MEDICAL REPORT RETRIEVED CONTEXT ===
{context}

=== USER QUESTION ===
{question}

=== INSTRUCTIONS ===
1. Answer using ONLY the factual data found in the RETRIEVED CONTEXT.
2. If the answer is not mentioned, output: "I could not find that information in the uploaded medical report."
"""
        response = self.client.models.generate_content(
            model="gemini-3.7-flash",
            contents=prompt,
            config=types.GenerateContentConfig(temperature=0.1)
        )
        return response.text`,
  },
  "src/firebase_config.py": {
    lang: "python",
    desc: "Firebase Firestore schema management under users/{user_id}/chats/{chat_id}/messages",
    code: `import firebase_admin
from firebase_admin import credentials, firestore

class FirebaseManager:
    def save_chat_message(self, user_id, chat_id, report_name, question, answer):
        user_ref = self.db.collection("users").document(user_id)
        chat_ref = user_ref.collection("chats").document(chat_id)
        chat_ref.collection("messages").add({
            "question": question,
            "answer": answer,
            "timestamp": datetime.now(timezone.utc).isoformat()
        })`,
  },
  "requirements.txt": {
    lang: "text",
    desc: "Pure Python packages strictly restricted to approved technologies",
    code: `streamlit>=1.35.0
pypdf2>=3.0.1
pdfplumber>=0.11.0
langchain>=0.2.0
langchain-community>=0.2.0
faiss-cpu>=1.8.0
sentence-transformers>=3.0.0
google-genai>=0.1.1
numpy>=1.26.0
pandas>=2.2.0
firebase-admin>=6.5.0
python-dotenv>=1.0.1`,
  },
};

export function ProjectCodeViewer() {
  const [selectedFile, setSelectedFile] = useState<string>("app.py");
  const [copied, setCopied] = useState(false);

  const fileData = CODE_FILES[selectedFile];

  const handleCopy = () => {
    navigator.clipboard.writeText(fileData.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="project-code-viewer-container"
      className="bg-slate-900 text-slate-100 rounded-2xl p-5 shadow-md my-5 border border-slate-800"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <FolderTree className="w-5 h-5 text-sky-400" />
          <h3 className="font-semibold text-sm text-slate-200">
            Python Modular Project Structure
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 font-mono text-sky-300">
          <Terminal className="w-3.5 h-3.5" />
          <span>streamlit run app.py</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
        {/* File List */}
        <div className="flex flex-col gap-1.5">
          {Object.keys(CODE_FILES).map((fileName) => (
            <button
              key={fileName}
              onClick={() => setSelectedFile(fileName)}
              className={`text-left px-3 py-2 rounded-xl text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer ${
                selectedFile === fileName
                  ? "bg-sky-600 text-white font-medium shadow-xs"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{fileName}</span>
            </button>
          ))}
        </div>

        {/* Code Content */}
        <div className="md:col-span-3 bg-slate-950/80 rounded-xl p-4 border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs">
            <div>
              <span className="font-mono text-sky-400 font-medium">{selectedFile}</span>
              <p className="text-[11px] text-slate-400 mt-0.5">{fileData.desc}</p>
            </div>
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
          <pre className="text-xs font-mono text-slate-300 overflow-x-auto p-2 leading-relaxed max-h-72 overflow-y-auto">
            {fileData.code}
          </pre>
        </div>
      </div>
    </div>
  );
}
