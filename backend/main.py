from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routes.chat import router as chat_router
from backend.routes.documents import router as documents_router


# FastAPI application

app = FastAPI(
    title="PolyRAG AI",
    description=(
        "Cross-Lingual Document Intelligence "
        "using multilingual RAG."
    ),
    version="1.0.0",
)


# CORS

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# API routers

app.include_router(documents_router)
app.include_router(chat_router)

# Root
@app.get("/")
async def root():
    return {
        "message": "Welcome to PolyRAG-AI, a multi lingual document intelligence system."
    }

# Health check

@app.get("/api/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "PolyRAG AI",
        "version": "1.0.0",
    }