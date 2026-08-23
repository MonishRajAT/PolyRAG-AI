import os
from pathlib import Path
from typing import List
import fitz
import pytesseract
from PIL import Image
from langchain_core.documents import Document


# Tesseract configuration

TESSERACT_PATH = os.getenv(
    "TESSERACT_PATH",
    "tesseract",
)

if TESSERACT_PATH != "tesseract":
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH


# OCR a single PDF page

def ocr_pdf_page(
    page: fitz.Page,
) -> str:
    """
    Render a PDF page as an image and extract
    text using Tesseract OCR.
    """

    pixmap = page.get_pixmap(
        matrix=fitz.Matrix(2, 2),
        alpha=False,
    )

    image = Image.frombytes(
        "RGB",
        [
            pixmap.width,
            pixmap.height,
        ],
        pixmap.samples,
    )

    text = pytesseract.image_to_string(
        image,
    )

    return text.strip()


# OCR entire PDF

def ocr_pdf(
    file_path: str,
) -> List[Document]:
    """
    OCR a PDF page-by-page.

    Returns LangChain Document objects with
    page-level metadata.
    """

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(
            f"Document not found: {file_path}"
        )

    documents = []

    pdf = fitz.open(str(path))

    try:
        for page_number, page in enumerate(pdf):

            text = ocr_pdf_page(page)

            if not text:
                continue

            documents.append(
                Document(
                    page_content=text,
                    metadata={
                        "source": path.name,
                        "page": page_number + 1,
                        "extraction_method": "ocr",
                    },
                )
            )

    finally:
        pdf.close()

    if not documents:
        raise ValueError(
            "OCR could not extract readable text "
            "from the document."
        )

    return documents