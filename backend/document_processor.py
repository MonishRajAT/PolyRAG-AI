from pathlib import Path
from typing import List
from langchain_community.document_loaders import (
    PyPDFLoader,
    TextLoader,
    Docx2txtLoader,
)
from langchain_core.documents import Document


# Supported file types

SUPPORTED_EXTENSIONS = {
    ".pdf",
    ".txt",
    ".docx",
}


# PDF extraction threshold

MIN_TEXT_CHARACTERS_PER_PAGE = 50


# Load document

def load_document(file_path: str) -> List[Document]:
    """
    Load a PDF, TXT, or DOCX file and return
    LangChain Document objects.

    PDF pages are kept as separate documents so
    page-level source information is preserved.
    """

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(
            f"Document not found: {file_path}"
        )

    extension = path.suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file type: {extension}"
        )

    if extension == ".pdf":
        loader = PyPDFLoader(str(path))

    elif extension == ".txt":
        loader = TextLoader(
            str(path),
            encoding="utf-8",
        )

    elif extension == ".docx":
        loader = Docx2txtLoader(str(path))

    else:
        raise ValueError(
            f"Unsupported file type: {extension}"
        )

    documents = loader.load()

    if not documents:
        raise ValueError(
            "No content could be extracted from the document."
        )

    return documents


# Analyze extraction quality

def analyze_extraction(
    documents: List[Document],
) -> dict:
    """
    Analyze extracted document content.

    Returns information about total characters,
    page count, and pages with very little text.
    """

    total_characters = 0
    low_text_pages = []

    for index, document in enumerate(documents):
        text = document.page_content.strip()
        character_count = len(text)

        total_characters += character_count

        # PDF pages have a page metadata field.
        # For TXT/DOCX this falls back to the index.
        page_number = document.metadata.get(
            "page",
            index,
        )

        if character_count < MIN_TEXT_CHARACTERS_PER_PAGE:
            low_text_pages.append(
                page_number + 1
            )

    return {
        "page_count": len(documents),
        "total_characters": total_characters,
        "low_text_pages": low_text_pages,
        "has_low_text_pages": bool(low_text_pages),
    }


# Normalize document metadata

def normalize_documents(
    documents: List[Document],
    source_filename: str,
    document_id: str,
) -> List[Document]:
    """
    Normalize metadata so every document chunk has
    consistent source information.
    """

    normalized_documents = []

    for index, document in enumerate(documents):

        document.metadata["document_id"] = document_id

        document.metadata["source"] = source_filename

        # Preserve page information when available.
        if "page" in document.metadata:
            document.metadata["page"] = (
                document.metadata["page"] + 1
            )
        else:
            document.metadata["page"] = index + 1

        normalized_documents.append(document)

    return normalized_documents


# Process document

def process_document(
    file_path: str,
    document_id: str,
) -> tuple[List[Document], dict]:
    """
    Complete document processing pipeline.

    Currently performs extraction and quality analysis.
    OCR fallback will be added in the next step.
    """

    path = Path(file_path)

    documents = load_document(
        file_path=str(path)
    )

    analysis = analyze_extraction(
        documents
    )

    documents = normalize_documents(
        documents=documents,
        source_filename=path.name,
        document_id=document_id,
    )

    return documents, analysis