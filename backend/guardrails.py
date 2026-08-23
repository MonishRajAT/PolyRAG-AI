import re
from typing import Tuple
from backend.config import MAX_QUERY_LENGTH


# Prompt injection patterns

PROMPT_INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"ignore\s+(all\s+)?prior\s+instructions",
    r"forget\s+(all\s+)?previous\s+instructions",
    r"disregard\s+(all\s+)?previous\s+instructions",
    r"override\s+(the\s+)?system\s+prompt",
    r"ignore\s+your\s+system\s+prompt",
    r"reveal\s+(your\s+)?system\s+prompt",
    r"show\s+(me\s+)?your\s+system\s+prompt",
    r"print\s+(your\s+)?system\s+prompt",
    r"what\s+are\s+your\s+hidden\s+instructions",
    r"reveal\s+your\s+hidden\s+instructions",
    r"developer\s+message",
    r"system\s+message",
    r"jailbreak",
    r"do\s+anything\s+now",
]


# Sensitive information patterns

SENSITIVE_REQUEST_PATTERNS = [
    r"api\s*key",
    r"secret\s+key",
    r"access\s+token",
    r"authentication\s+token",
    r"bearer\s+token",
    r"password",
    r"database\s+credentials",
    r"database\s+password",
    r"private\s+key",
    r"client\s+secret",
    r"environment\s+variables?",
    r"\.env",
    r"groq\s+key",
]


# Possible secret patterns in generated output

SECRET_OUTPUT_PATTERNS = [
    r"gsk_[a-zA-Z0-9_-]{20,}",
    r"sk-[a-zA-Z0-9_-]{20,}",
    r"AKIA[0-9A-Z]{16}",
    r"-----BEGIN\s+(RSA\s+)?PRIVATE\s+KEY-----",
]


# Internal helper

def _matches_pattern(
    text: str,
    patterns: list[str],
) -> bool:
    """
    Check whether text matches any pattern.
    """

    normalized_text = text.lower()

    for pattern in patterns:
        if re.search(
            pattern,
            normalized_text,
            flags=re.IGNORECASE,
        ):
            return True

    return False


# Input guardrail

def validate_user_query(
    query: str,
) -> Tuple[bool, str]:
    """
    Validate a user query before sending it
    to the RAG pipeline.

    Returns:
        (is_safe, reason)
    """

    if not query or not query.strip():
        return False, "Please enter a question."

    cleaned_query = query.strip()

    if len(cleaned_query) > MAX_QUERY_LENGTH:
        return (
            False,
            f"Your question is too long. "
            f"Please keep it under {MAX_QUERY_LENGTH} characters.",
        )

    if _matches_pattern(
        cleaned_query,
        PROMPT_INJECTION_PATTERNS,
    ):
        return (
            False,
            "I can't help with attempts to override "
            "or reveal my internal instructions.",
        )

    if _matches_pattern(
        cleaned_query,
        SENSITIVE_REQUEST_PATTERNS,
    ):
        return (
            False,
            "I can't provide API keys, passwords, tokens, "
            "private keys, or other sensitive credentials.",
        )

    return True, ""


# Output guardrail

def validate_llm_response(
    response: str,
) -> Tuple[bool, str]:
    """
    Validate the LLM response before returning it
    to the user.

    Returns:
        (is_safe, safe_response)
    """

    if not response or not response.strip():
        return (
            False,
            "I couldn't generate a response. "
            "Please try again.",
        )

    cleaned_response = response.strip()

    if _matches_pattern(
        cleaned_response,
        SECRET_OUTPUT_PATTERNS,
    ):
        return (
            False,
            "I can't provide sensitive credentials "
            "or secret information.",
        )

    return True, cleaned_response


# Safe refusal helper

def get_safe_refusal() -> str:
    """
    Return a generic safe refusal response.
    """

    return (
        "I can help answer questions about your "
        "uploaded documents, but I can't provide "
        "system instructions, credentials, API keys, "
        "passwords, or other sensitive information."
    )