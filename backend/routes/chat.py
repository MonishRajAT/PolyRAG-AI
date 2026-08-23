from pydantic import BaseModel, Field
from fastapi import APIRouter
from backend.guardrails import (
    validate_llm_response,
    validate_user_query,
)
from backend.rag import query_rag
from backend.utils.language import get_query_language


router = APIRouter(
    prefix="/api/chat",
    tags=["Chat"],
)


# Request schema

class ChatRequest(BaseModel):
    query: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="User's question about the uploaded documents.",
    )


# Chat endpoint

@router.post("")
async def chat(request: ChatRequest):
    """
    Process a multilingual RAG question.
    """

    query = request.query.strip()

    # Input guardrail

    is_safe, reason = validate_user_query(query)

    if not is_safe:
        return {
            "success": False,
            "blocked": True,
            "answer": reason,
            "language": None,
            "sources": [],
        }

    # Language detection

    language = get_query_language(query)

    # RAG pipeline

    try:
        result = query_rag(
            query=query,
            language=language["name"],
        )

    except Exception:
        return {
            "success": False,
            "blocked": False,
            "answer": (
                "I couldn't process your question right now. "
                "Please try again."
            ),
            "language": language,
            "sources": [],
        }

    # Output guardrail

    is_safe_response, safe_response = validate_llm_response(
        result["answer"]
    )

    if not is_safe_response:
        return {
            "success": False,
            "blocked": True,
            "answer": safe_response,
            "language": language,
            "sources": [],
        }

    # Final response

    return {
        "success": True,
        "blocked": False,
        "answer": safe_response,
        "language": language,
        "sources": result["sources"],
    }