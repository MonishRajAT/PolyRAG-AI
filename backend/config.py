from pathlib import Path
import os
from dotenv import load_dotenv

# Project paths

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"
UPLOAD_DIR = BASE_DIR / "uploads"
VECTORSTORE_DIR = BASE_DIR / "vectorstore"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
VECTORSTORE_DIR.mkdir(parents=True, exist_ok=True)

# Environment variables

load_dotenv(BASE_DIR / ".env")

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise RuntimeError(
        "GROQ_API_KEY is missing. Add it to the .env file."
    )

# LLM configuration

LLM_MODEL = "openai/gpt-oss-120b"
LLM_TEMPERATURE = 0.2
MAX_OUTPUT_TOKENS = 1024

# Embedding configuration

EMBEDDING_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"

# RAG configuration

CHUNK_SIZE = 800
CHUNK_OVERLAP = 120

TOP_K_RESULTS = 5

# Supported languages

SUPPORTED_LANGUAGES = {
    "en": "English",
    "hi": "Hindi",
    "kn": "Kannada",
    "ta": "Tamil",
    "te": "Telugu",
    "ml": "Malayalam",
}

# Upload configuration

MAX_FILE_SIZE_MB = 10

ALLOWED_FILE_EXTENSIONS = {
    ".pdf",
    ".txt",
    ".docx",
}

# Guardrail configuration

MAX_QUERY_LENGTH = 1000
BLOCK_SENSITIVE_REQUESTS = True