from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, File, HTTPException, UploadFile
from backend.config import (
    ALLOWED_FILE_EXTENSIONS,
    MAX_FILE_SIZE_MB,
    UPLOAD_DIR,
)
from backend.rag import delete_document, index_document


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"],
)


# Upload document

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
):
    """
    Upload and index a PDF, TXT, or DOCX document.
    """

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file was provided.",
        )

    original_filename = Path(file.filename).name
    extension = Path(original_filename).suffix.lower()

    if extension not in ALLOWED_FILE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported file type. "
                "Only PDF, TXT, and DOCX files are allowed."
            ),
        )

    file_content = await file.read()

    max_file_size = MAX_FILE_SIZE_MB * 1024 * 1024

    if len(file_content) > max_file_size:
        raise HTTPException(
            status_code=413,
            detail=(
                f"File is too large. "
                f"Maximum size is {MAX_FILE_SIZE_MB} MB."
            ),
        )

    document_id = uuid4().hex

    stored_filename = (
        f"{document_id}{extension}"
    )

    file_path = UPLOAD_DIR / stored_filename

    try:
        file_path.write_bytes(file_content)

        chunk_count = index_document(
            file_path=str(file_path),
            document_id=document_id,
        )

    except Exception as exc:
        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to process document: {exc}",
        ) from exc

    return {
        "success": True,
        "document_id": document_id,
        "filename": original_filename,
        "chunks_indexed": chunk_count,
    }


# List documents

@router.get("")
async def list_documents():
    """
    Return uploaded documents.
    """

    documents = []

    for file_path in UPLOAD_DIR.iterdir():
        if not file_path.is_file():
            continue

        documents.append(
            {
                "filename": file_path.name,
                "size_bytes": file_path.stat().st_size,
            }
        )

    return {
        "documents": documents,
        "count": len(documents),
    }


# Delete document

@router.delete("/{document_id}")
async def remove_document(
    document_id: str,
):
    """
    Delete a document and its vector chunks.
    """

    matching_files = []

    for file_path in UPLOAD_DIR.iterdir():
        if file_path.is_file() and file_path.name.startswith(
            document_id
        ):
            matching_files.append(file_path)

    if not matching_files:
        raise HTTPException(
            status_code=404,
            detail="Document not found.",
        )

    try:
        delete_document(document_id)

        for file_path in matching_files:
            file_path.unlink()

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete document: {exc}",
        ) from exc

    return {
        "success": True,
        "document_id": document_id,
        "message": "Document deleted successfully.",
    }