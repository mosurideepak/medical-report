"""
app.py
Medical Report Chatbot - Production Streamlit Application
A RAG-powered application for extracting, vectorizing, and answering grounded questions
from uploaded PDF medical reports using Streamlit, LangChain, FAISS, Sentence Transformers,
Gemini API, and Firebase.
"""

import os
import uuid
import datetime
from typing import Dict, Any, List
import streamlit as st
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

# Import internal modules
from src.pdf_processor import PDFProcessor, PDFProcessingError
from src.rag_pipeline import MedicalRAGPipeline
from src.gemini_client import GeminiMedicalClient, MEDICAL_DISCLAIMER
from src.firebase_config import FirebaseManager
from src.utils import get_custom_css, MEDICAL_DISCLAIMER_TEXT, SAMPLE_MEDICAL_REPORT_TEXT

# --- Streamlit Page Configuration ---
st.set_page_config(
    page_title="Medical Report Chatbot",
    page_icon="🩺",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Inject custom healthcare aesthetic CSS
st.markdown(get_custom_css(), unsafe_allow_html=True)


# --- Session State Initialization ---
def init_session_state():
    """Initialize persistent Streamlit session variables."""
    if "user_id" not in st.session_state:
        st.session_state.user_id = str(uuid.uuid4())[:8]
    
    if "chat_id" not in st.session_state:
        st.session_state.chat_id = str(uuid.uuid4())[:8]

    if "chat_history" not in st.session_state:
        st.session_state.chat_history = []

    if "report_processed" not in st.session_state:
        st.session_state.report_processed = False

    if "report_metadata" not in st.session_state:
        st.session_state.report_metadata = {}

    if "report_text" not in st.session_state:
        st.session_state.report_text = ""

    if "rag_pipeline" not in st.session_state:
        st.session_state.rag_pipeline = MedicalRAGPipeline()

    if "gemini_client" not in st.session_state:
        api_key = os.environ.get("GEMINI_API_KEY", "")
        if api_key:
            try:
                st.session_state.gemini_client = GeminiMedicalClient(api_key=api_key)
            except Exception as e:
                st.session_state.gemini_client = None
        else:
            st.session_state.gemini_client = None

    if "firebase_manager" not in st.session_state:
        st.session_state.firebase_manager = FirebaseManager()


init_session_state()


# --- Helper Functions ---
def process_pdf_document(file_bytes: bytes, filename: str):
    """Extract text from PDF, chunk it, and index into FAISS vector database."""
    with st.spinner("Processing medical report (extracting text, generating embeddings)..."):
        try:
            processor = PDFProcessor()
            cleaned_text, metadata = processor.extract_text_and_metadata(file_bytes, filename)
            
            # Reset and rebuild RAG pipeline
            rag: MedicalRAGPipeline = st.session_state.rag_pipeline
            rag.clear()
            num_chunks = rag.build_vector_store(cleaned_text, metadata)
            
            # Update state
            st.session_state.report_text = cleaned_text
            st.session_state.report_metadata = {
                **metadata,
                "chunk_count": num_chunks,
                "uploaded_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
            st.session_state.report_processed = True
            st.session_state.chat_id = str(uuid.uuid4())[:8]  # New chat session for new report
            st.session_state.chat_history = []  # Clear previous document chat
            
            st.success("Your medical report has been processed successfully.")
        except PDFProcessingError as pe:
            st.error(f"PDF Processing Error: {str(pe)}")
            st.session_state.report_processed = False
        except Exception as ex:
            st.error(f"An unexpected error occurred while processing the document: {str(ex)}")
            st.session_state.report_processed = False


def ask_question(question: str):
    """Handle question submission, FAISS retrieval, Gemini generation, and Firestore storage."""
    if not question.strip():
        return

    # Check for Gemini Client
    client: GeminiMedicalClient = st.session_state.gemini_client
    if not client:
        # Try initializing with env variable
        api_key = os.environ.get("GEMINI_API_KEY", "")
        if not api_key:
            st.error("Gemini API Key is not configured. Please set GEMINI_API_KEY in your environment or .env file.")
            return
        try:
            client = GeminiMedicalClient(api_key=api_key)
            st.session_state.gemini_client = client
        except Exception as e:
            st.error(f"Failed to initialize Gemini API: {str(e)}")
            return

    rag: MedicalRAGPipeline = st.session_state.rag_pipeline
    
    # 1. Semantic retrieval from FAISS
    with st.spinner("Searching document context and generating grounded answer..."):
        retrieved_chunks = rag.retrieve(question, top_k=4)
        context = rag.format_context_for_llm(retrieved_chunks)
        
        # 2. Generate answer with Gemini
        answer = client.generate_grounded_answer(
            question=question,
            context=context,
            chat_history=st.session_state.chat_history
        )
        
        timestamp = datetime.datetime.now().strftime("%I:%M %p")
        
        # 3. Update session chat history
        chat_item = {
            "question": question,
            "answer": answer,
            "timestamp": timestamp,
            "retrieved_chunks": len(retrieved_chunks)
        }
        st.session_state.chat_history.append(chat_item)

        # 4. Save to Firebase Firestore
        fb: FirebaseManager = st.session_state.firebase_manager
        report_name = st.session_state.report_metadata.get("filename", "unknown_report.pdf")
        fb.save_chat_message(
            user_id=st.session_state.user_id,
            chat_id=st.session_state.chat_id,
            report_name=report_name,
            question=question,
            answer=answer
        )


# --- Sidebar UI ---
with st.sidebar:
    st.markdown("### 🩺 Medical Report Chatbot")
    st.caption("AI-powered clinical document analysis with strict RAG grounding.")
    st.divider()

    st.markdown("#### 📄 Upload Medical Report")
    uploaded_file = st.file_uploader(
        "Choose a PDF file",
        type=["pdf"],
        help="Upload diagnostic lab results, discharge summaries, or pathology reports in PDF format."
    )
    
    if uploaded_file is not None:
        # Check if new file was uploaded
        current_file_name = st.session_state.report_metadata.get("filename")
        if current_file_name != uploaded_file.name:
            file_bytes = uploaded_file.read()
            process_pdf_document(file_bytes, uploaded_file.name)

    st.caption("Supported format: PDF (selectable text)")
    
    # Sample document loader for quick testing
    st.markdown("---")
    st.markdown("#### 🧪 Test with Sample Report")
    if st.button("Load Sample Blood Test Report", use_container_width=True):
        sample_bytes = SAMPLE_MEDICAL_REPORT_TEXT.encode("utf-8")
        # Direct text indexing for the sample
        rag: MedicalRAGPipeline = st.session_state.rag_pipeline
        rag.clear()
        meta = {
            "filename": "Metropolitan_Hospital_CBC_CMP.pdf (Sample)",
            "page_count": 2,
            "char_count": len(SAMPLE_MEDICAL_REPORT_TEXT),
            "word_count": len(SAMPLE_MEDICAL_REPORT_TEXT.split()),
            "extraction_method": "Clinical Sample Data"
        }
        num_chunks = rag.build_vector_store(SAMPLE_MEDICAL_REPORT_TEXT, meta)
        st.session_state.report_text = SAMPLE_MEDICAL_REPORT_TEXT
        st.session_state.report_metadata = {
            **meta,
            "chunk_count": num_chunks,
            "uploaded_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        st.session_state.report_processed = True
        st.session_state.chat_id = str(uuid.uuid4())[:8]
        st.session_state.chat_history = []
        st.success("Sample Medical Report loaded and indexed.")
        st.rerun()

    # Clear Chat & Reset Session
    st.markdown("---")
    if st.button("🗑️ Clear Chat History", use_container_width=True):
        st.session_state.chat_history = []
        st.rerun()

    st.divider()
    st.markdown("#### ℹ️ About Project")
    st.markdown(
        """
        - **Pipeline**: LangChain + FAISS + Sentence Transformers (`all-MiniLM-L6-v2`)
        - **LLM Engine**: Gemini API (`gemini-3.7-flash`)
        - **Persistence**: Firebase Firestore
        - **Strict Grounding**: Refuses out-of-context medical queries
        """
    )


# --- Main Application Screen ---

# 1. Header Banner
st.markdown(
    """
    <div class="header-banner">
        <div style="font-size: 38px;">🩺</div>
        <div>
            <h1 class="header-title">Medical Report Chatbot</h1>
            <p class="header-subtitle">Upload your medical report and ask questions based strictly on your document.</p>
        </div>
    </div>
    """,
    unsafe_allow_html=True
)

# 2. Medical Safety Disclaimer
st.markdown(
    f"""
    <div class="disclaimer-box">
        <strong>⚠️ Medical Safety Notice:</strong> {MEDICAL_DISCLAIMER_TEXT}
    </div>
    """,
    unsafe_allow_html=True
)

# 3. Body View: Conditional rendering depending on whether report is processed
if not st.session_state.report_processed:
    # Welcome / Upload Prompt Screen
    st.markdown(
        """
        <div style="background: #ffffff; border: 1px dashed #93c5fd; border-radius: 16px; padding: 40px 24px; text-align: center; margin: 20px 0;">
            <div style="font-size: 48px; margin-bottom: 12px;">📑</div>
            <h3 style="color: #0f172a; margin-bottom: 8px;">Upload Your Medical Report</h3>
            <p style="color: #64748b; max-width: 580px; margin: 0 auto 20px auto; font-size: 15px;">
                Please upload a PDF of your diagnostic lab results, blood work, or clinical summary in the sidebar or click <strong>'Load Sample Blood Test Report'</strong> to begin asking questions.
            </p>
            <div style="display: inline-flex; gap: 16px; color: #0284c7; font-size: 13.5px; background: #f0f9ff; padding: 8px 16px; border-radius: 24px;">
                <span>🔒 Private & Local FAISS Index</span>
                <span>•</span>
                <span>🩺 Strictly Grounded Medical AI</span>
                <span>•</span>
                <span>📊 Lab Test Value Extraction</span>
            </div>
        </div>
        """,
        unsafe_allow_html=True
    )
else:
    # Document Metadata Card
    meta = st.session_state.report_metadata
    st.markdown(
        f"""
        <div class="status-card">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                <div>
                    <span style="font-weight: 600; color: #0f172a; font-size: 15px;">📄 {meta.get('filename', 'Report')}</span>
                    <span style="color: #0284c7; background: #e0f2fe; padding: 2px 8px; border-radius: 12px; font-size: 12px; margin-left: 8px; font-weight: 500;">Processed & Indexed</span>
                </div>
                <div style="font-size: 13px; color: #64748b;">
                    <span>Pages: <strong>{meta.get('page_count', 1)}</strong></span> &nbsp;|&nbsp;
                    <span>RAG Chunks: <strong>{meta.get('chunk_count', 0)}</strong></span> &nbsp;|&nbsp;
                    <span>Words: <strong>{meta.get('word_count', 0)}</strong></span>
                </div>
            </div>
        </div>
        """,
        unsafe_allow_html=True
    )

    # Example questions pills
    st.markdown("##### 💡 Suggested Questions")
    col1, col2, col3 = st.columns(3)
    with col1:
        if st.button("🔍 What are the important findings?", use_container_width=True):
            ask_question("What are the important findings?")
            st.rerun()
        if st.button("⚠️ Are there any abnormal values?", use_container_width=True):
            ask_question("Are there any abnormal values?")
            st.rerun()
    with col2:
        if st.button("🗣️ Explain this report in simple language.", use_container_width=True):
            ask_question("Explain this report in simple language.")
            st.rerun()
        if st.button("📊 What does this result mean?", use_container_width=True):
            ask_question("What does this result mean?")
            st.rerun()
    with col3:
        if st.button("📝 Summarize my report.", use_container_width=True):
            ask_question("Summarize my report.")
            st.rerun()

    st.markdown("---")

    # Chat history rendering
    st.markdown("##### 💬 Consultation Chat")
    
    if not st.session_state.chat_history:
        st.info("No questions asked yet. Choose a suggested question above or type your question below.")
    else:
        for idx, chat in enumerate(st.session_state.chat_history):
            # User Message
            st.markdown(
                f"""
                <div class="user-bubble">
                    <strong>You</strong><br>
                    {chat['question']}
                    <div class="timestamp-text" style="color: #e0f2fe; text-align: right;">{chat['timestamp']}</div>
                </div>
                """,
                unsafe_allow_html=True
            )
            
            # Assistant Message
            st.markdown(
                f"""
                <div class="assistant-bubble">
                    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
                        <span style="font-size: 16px;">🩺</span>
                        <strong style="color: #0284c7;">Medical Assistant</strong>
                        <span style="font-size: 11px; color: #94a3b8; margin-left: auto;">{chat['timestamp']}</span>
                    </div>
                    {chat['answer'].replace(chr(10), '<br>')}
                </div>
                """,
                unsafe_allow_html=True
            )

    # Chat Input Box
    st.markdown("<br>", unsafe_allow_html=True)
    user_query = st.chat_input("Ask a question about your uploaded medical report...")
    if user_query:
        ask_question(user_query)
        st.rerun()
