# 🩺 Medical Report Chatbot

A production-ready **Retrieval-Augmented Generation (RAG)** application designed to analyze uploaded medical reports in PDF format and provide strictly grounded, factual answers to patient questions.

---

## 🌟 Key Features

- **Strict Document Grounding**: The AI answers queries **only** using factual context retrieved from the uploaded medical report. If data is not present in the document, it explicitly replies: *"I could not find that information in the uploaded medical report."*
- **End-to-End RAG Pipeline**:
  1. High-accuracy PDF text extraction via `pdfplumber` and `PyPDF2`.
  2. Context-preserving medical text chunking with `LangChain`'s `RecursiveCharacterTextSplitter`.
  3. Dense 384-dimensional vector embeddings with `Sentence Transformers` (`all-MiniLM-L6-v2`).
  4. Ultra-fast semantic similarity indexing using `FAISS` (Facebook AI Similarity Search).
  5. Grounded synthesis using the Google **Gemini API** (`gemini-2.5-flash`).
- **Clinical Safety Guardrails**: Built-in disclaimers reminding users that the assistant is an informational tool and not a substitute for clinical diagnosis or physician consultation.
- **Firebase Firestore Integration**: Persistent session and chat storage structured hierarchically under `users/{user_id}/chats/{chat_id}/messages`.
- **Modern Hospital-Themed Interface**: Clean Streamlit UI with white/light cyan gradients, soft blue accents, readable typography, suggested question pills, and real-time processing status.

---

## 🏗️ Project Architecture & Folder Structure

```text
medical-report-chatbot/
│
├── app.py                      # Main Streamlit frontend & application orchestration
├── requirements.txt            # Python dependencies
├── .gitignore                  # Git ignore rules for virtualenvs, caches & credentials
├── .env.example                # Example environment variable configuration
├── README.md                   # Complete documentation
│
└── src/
    ├── pdf_processor.py        # PDF text extraction, validation & cleaning (pdfplumber / PyPDF2)
    ├── rag_pipeline.py         # Text chunking, SentenceTransformer embeddings & FAISS vector search
    ├── gemini_client.py        # Gemini API client with strict medical grounding prompt engineering
    ├── firebase_config.py      # Firebase Admin SDK & Firestore chat history management
    └── utils.py                # Healthcare styling CSS, sample report data & safety disclaimers
```

---

## 🧰 Allowed Technologies

- **Language**: Python 3.10+
- **Frontend**: Streamlit
- **PDF Extraction**: `pdfplumber`, `PyPDF2`
- **Text Chunking**: `LangChain` (`RecursiveCharacterTextSplitter`)
- **Vector Embeddings**: `Sentence Transformers` (`all-MiniLM-L6-v2`)
- **Vector Database**: `FAISS` (CPU)
- **Large Language Model**: Google Gemini API (`google-genai`)
- **Data Manipulation**: `NumPy`, `Pandas`
- **Database & Persistence**: `firebase-admin` (Google Cloud Firestore)

---

## 🚀 Installation & Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/medical-report-chatbot.git
cd medical-report-chatbot
```

### 2. Create and Activate a Python Virtual Environment
```bash
# On macOS/Linux:
python3 -m venv venv
source venv/bin/activate

# On Windows:
python -m venv venv
venv\Scripts\activate
```

### 3. Install Required Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables
Copy the example environment file:
```bash
cp .env.example .env
```
Edit `.env` to include your **Gemini API Key**:
```env
GEMINI_API_KEY="AIzaSyYourGeminiApiKeyHere"

# Optional Firebase Configuration (for cloud persistence)
FIREBASE_SERVICE_ACCOUNT_KEY=""
FIREBASE_PROJECT_ID="your-firebase-project-id"
```

---

## ▶️ Running the Application

Launch the Streamlit app with:
```bash
streamlit run app.py
```

The application will open in your default browser at `http://localhost:8501`.

---

## 🔄 RAG Workflow Execution

```
[ User PDF Upload ]
        │
        ▼
[ PDFProcessor (pdfplumber/PyPDF2) ] ───► [ Clean Text & Page Metadata ]
        │
        ▼
[ LangChain RecursiveCharacterTextSplitter ]
        │
        ▼
[ SentenceTransformers (all-MiniLM-L6-v2) ] ───► [ Normalized 384-d Vectors ]
        │
        ▼
[ FAISS Vector Index (IndexFlatIP) ]
        │
        ▼
[ User Question ] ───► [ Query Vector ] ───► [ Top-K Cosine Retrieval ]
                                                    │
                                                    ▼
[ Strictly Grounded System Prompt + Retrieved Excerpts ]
                                                    │
                                                    ▼
                                            [ Gemini API ]
                                                    │
                                                    ▼
                                    [ Grounded Answer + Safety Notice ]
                                                    │
                                                    ▼
                                    [ Stored to Firestore & Rendered ]
```

---

## 📊 Firestore Database Schema

When Firebase credentials are provided, interactions are persisted in Firestore using the following schema:

```
users (collection)
└── {user_id} (document)
    ├── email: string
    ├── created_at: ISO timestamp
    └── chats (subcollection)
        └── {chat_id} (document)
            ├── report_name: string
            ├── created_at: ISO timestamp
            ├── updated_at: ISO timestamp
            └── messages (subcollection)
                └── {message_id} (document)
                    ├── question: string
                    ├── answer: string
                    ├── timestamp: ISO timestamp
```

---

## 🛡️ Medical Safety & Grounding Principles

1. **Zero Hallucination Tolerance**: The model is strictly instructed never to fabricate blood parameters, reference limits, or clinical findings.
2. **Refusal on Out-of-Scope Questions**: Questions about conditions not documented in the report prompt an explicit refusal.
3. **No Unsolicited Diagnoses**: The chatbot only reports what was written by laboratory staff or physicians in the report.
4. **Always-On Disclaimer**:
   > *"This chatbot provides information based strictly on the uploaded medical report and is not a substitute for professional medical advice. Always consult a qualified healthcare professional for diagnosis or treatment."*
