from langdetect import detect, LangDetectException
from backend.config import SUPPORTED_LANGUAGES

def detect_language(text: str) -> str:
    """
    Detect the language of the user's query.

    Returns:
        ISO language code such as 'en', 'hi', 'kn', etc.
    """

    if not text or not text.strip():
        return "en"

    try:
        detected_language = detect(text.strip())
    except LangDetectException:
        return "en"

    if detected_language in SUPPORTED_LANGUAGES:
        return detected_language

    return "en"

def get_language_name(language_code: str) -> str:
    """
    Convert a language code into its human-readable name.
    """

    return SUPPORTED_LANGUAGES.get(
        language_code,
        "English",
    )

def get_query_language(text: str) -> dict:
    """
    Detect the user's language and return both
    language code and language name.
    """

    language_code = detect_language(text)

    return {
        "code": language_code,
        "name": get_language_name(language_code),
    }