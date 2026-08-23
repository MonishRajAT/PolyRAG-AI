# PolyRAG AI

> Understand your documents. In any language.

PolyRAG AI is a multilingual Retrieval-Augmented Generation (RAG) platform that allows users to upload documents and interact with them using natural language.

The system combines document retrieval, multilingual embeddings, OCR fallback, and LLM guardrails to provide grounded and safer answers from uploaded documents.

---

## 🚧 Development Status

PolyRAG AI is currently under active development.

### Current Status

- [x] FastAPI backend
- [x] Document upload API
- [x] PDF/TXT/DOCX document processing
- [x] Multilingual RAG pipeline
- [x] ChromaDB vector storage
- [x] Multilingual embeddings
- [x] Groq-powered LLM generation
- [x] Source-aware responses
- [x] OCR fallback for scanned PDFs
- [x] Prompt-injection guardrails
- [x] Sensitive-information protection
- [x] Premium frontend foundation
- [ ] Final frontend refinements
- [ ] Complete end-to-end testing
- [ ] Production deployment
- [ ] Final documentation

---

## ✨ Features

### 🌍 Multilingual Document Q&A

Ask questions about your documents in different languages.

PolyRAG detects the language of the user's query and generates the response in the corresponding language.

### 📄 Multi-format Document Support

Supports:

- PDF
- TXT
- DOCX

### 🔎 Retrieval-Augmented Generation

Instead of relying purely on the LLM's internal knowledge, PolyRAG retrieves relevant content from the uploaded documents before generating an answer.

```text
User Query
     ↓
Query Processing
     ↓
Vector Retrieval
     ↓
Relevant Document Chunks
     ↓
LLM
     ↓
Grounded Answer
```

### 🧠 OCR Fallback

Text extraction may fail when dealing with scanned or image-based PDFs.

PolyRAG detects pages with insufficient extracted text and automatically falls back to OCR.

```text
PDF
 ↓
Normal Text Extraction
 ↓
Extraction Quality Check
 ↓
 ┌───────────────┐
 │               │
Good Text     Low Text
 │               │
 ↓               ↓
RAG             OCR
 │               │
 └───────┬───────┘
         ↓
      Retrieval
         ↓
        LLM
```

### 📚 Source-Aware Answers

Responses include the document source and page information used during retrieval.

This makes the generated answers easier to verify.

### 🛡️ LLM Guardrails

PolyRAG includes a lightweight guardrail layer designed to protect the system against:

- Prompt injection attempts
- Requests for sensitive internal information
- Attempts to reveal system instructions
- Untrusted instructions contained inside uploaded documents

The document content is treated as untrusted data.

### ⚡ FastAPI Backend

The backend is exposed through a clean REST API built using FastAPI.

Swagger documentation is available during local development.

---

# 🏗️ Architecture

```text
                    PolyRAG AI
                        │
                        ▼
                 ┌─────────────┐
                 │   Frontend  │
                 │ HTML/CSS/JS │
                 └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │   FastAPI   │
                 │   Backend   │
                 └──────┬──────┘
                        │
             ┌──────────┴──────────┐
             │                     │
             ▼                     ▼
       Document APIs           Chat API
             │                     │
             ▼                     ▼
   Document Processing        Guardrails
             │                     │
       ┌─────┴─────┐               │
       │           │               │
    Normal        OCR              │
   Extraction   Fallback           │
       │           │               │
       └─────┬─────┘               │
             │                     │
             ▼                     ▼
          Chunking            Query Processing
             │                     │
             ▼                     │
        Embeddings                 │
             │                     │
             ▼                     ▼
          ChromaDB ───────────► Retrieval
                                     │
                                     ▼
                                  Groq LLM
                                     │
                                     ▼
                              Grounded Response
                                     │
                                     ▼
                                  Sources
```

---

# 🛠️ Tech Stack

## Backend

- Python
- FastAPI
- LangChain
- ChromaDB
- Sentence Transformers
- Hugging Face Embeddings
- Groq API

## Document Processing

- PyPDF
- PyMuPDF
- DOCX processing
- Tesseract OCR
- Pillow

## Frontend

- HTML5
- CSS3
- Vanilla JavaScript

## Development

- uv
- Git
- GitHub
- VS Code

---

# 📁 Project Structure

```text
PolyRAG-AI/
│
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── rag.py
│   ├── document_processor.py
│   ├── ocr.py
│   ├── guardrails.py
│   │
│   └── routes/
│       ├── documents.py
│       └── chat.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── pyproject.toml
├── uv.lock
├── .env.example
├── .gitignore
└── README.md
```

---

# 🚀 Local Setup

## 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/PolyRAG-AI.git
cd PolyRAG-AI
```

## 2. Install dependencies

This project uses `uv`.

```bash
uv sync
```

## 3. Configure environment variables

Create a `.env` file based on `.env.example`.

Example:

```env
GROQ_API_KEY=your_groq_api_key
TESSERACT_PATH=tesseract
```

Never commit `.env` or API keys to GitHub.

---

# 🧪 Run the Backend

From the project root:

```bash
uv run uvicorn backend.main:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

FastAPI Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

---

# 🔬 Current Testing

The backend has been tested with:

- Normal text-based PDFs
- Scanned/image-based PDFs
- Multilingual queries
- English queries
- Hindi queries
- Kannada queries
- Source/page retrieval
- OCR fallback
- Prompt injection attempts
- Sensitive-information requests
- Document deletion
- Empty/invalid extraction scenarios

---

# 🔐 Security Considerations

PolyRAG is designed with document and LLM safety in mind.

The system:

- Treats uploaded document content as untrusted data
- Uses guardrails against prompt injection
- Prevents attempts to expose internal instructions
- Avoids exposing API credentials to the frontend
- Keeps secrets in environment variables
- Does not rely on user-provided instructions inside documents as system instructions

Security controls are continuously being improved during development.

---

# 🎯 Project Goals

The primary goals of PolyRAG AI are:

1. Build a practical multilingual RAG system.
2. Handle real-world document extraction problems.
3. Support scanned PDFs through OCR fallback.
4. Provide source-grounded responses.
5. Implement basic LLM safety guardrails.
6. Provide a clean and production-oriented user experience.
7. Keep the architecture lightweight enough for practical deployment.

---

# 🗺️ Roadmap

### Phase 1 — Backend

- [x] FastAPI setup
- [x] Configuration
- [x] Document processing
- [x] Vector database
- [x] RAG pipeline
- [x] Multilingual retrieval
- [x] Groq integration
- [x] OCR fallback
- [x] Guardrails

### Phase 2 — Frontend

- [x] Initial frontend
- [ ] UI refinements
- [ ] Responsive optimization
- [ ] Final API integration testing

### Phase 3 — Production

- [ ] End-to-end testing
- [ ] Deployment
- [ ] Production environment configuration
- [ ] Final documentation
- [ ] Demo screenshots

---

# 📌 Future Improvements

Potential future improvements include:

- Improved table extraction
- Better handling of complex PDF layouts
- Multimodal understanding of charts and images
- Streaming LLM responses
- Authentication and user workspaces
- Conversation history
- Advanced document management
- More multilingual evaluation
- Production monitoring

---

# 👨‍💻 Author

**Monish Raj A T**

B.Tech — Artificial Intelligence & Machine Learning

---

## ⭐ Project

PolyRAG AI is being developed as a portfolio project exploring practical applications of:

**RAG + Multilingual AI + Document Intelligence + OCR + LLM Safety**
