"""
src/pdf_processor.py
Module for handling PDF extraction, validation, cleaning, and metadata parsing
from medical reports using PyPDF2 and pdfplumber.
"""

import io
import re
from typing import Dict, Any, Tuple, Optional
import PyPDF2
import pdfplumber


class PDFProcessingError(Exception):
    """Custom exception for errors during PDF processing."""
    pass


class PDFProcessor:
    """
    Extracts text and metadata from uploaded medical report PDF files.
    Employs fallback strategies between pdfplumber and PyPDF2 for maximum resilience.
    """

    def __init__(self, min_char_count: int = 20):
        """
        Initialize the PDF processor.
        
        Args:
            min_char_count: Minimum characters required to consider extraction valid.
        """
        self.min_char_count = min_char_count

    def extract_text_and_metadata(self, file_bytes: bytes, filename: str = "medical_report.pdf") -> Tuple[str, Dict[str, Any]]:
        """
        Extract clean text and structural metadata from a PDF file buffer.
        
        Args:
            file_bytes: Raw bytes of the uploaded PDF file.
            filename: Original file name.
            
        Returns:
            Tuple of (cleaned_text, metadata_dict)
            
        Raises:
            PDFProcessingError: When PDF is corrupt, password-protected, or unreadable.
        """
        if not file_bytes:
            raise PDFProcessingError("Uploaded file is empty. Please provide a valid medical report.")

        metadata: Dict[str, Any] = {
            "filename": filename,
            "page_count": 0,
            "char_count": 0,
            "word_count": 0,
            "extraction_method": None,
            "is_scanned_warning": False
        }

        extracted_text = ""
        page_texts = []

        # Strategy 1: Try pdfplumber for high-accuracy layout & table preservation
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                metadata["page_count"] = len(pdf.pages)
                for idx, page in enumerate(pdf.pages):
                    text = page.extract_text(layout=True) or page.extract_text() or ""
                    if text.strip():
                        page_texts.append(f"--- Page {idx + 1} ---\n" + text.strip())
                
                if page_texts:
                    extracted_text = "\n\n".join(page_texts)
                    metadata["extraction_method"] = "pdfplumber"
        except Exception as e:
            # Fall back to PyPDF2 if pdfplumber fails
            pass

        # Strategy 2: Fallback to PyPDF2 if pdfplumber was empty or errored
        if not extracted_text.strip():
            try:
                pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
                if pdf_reader.is_encrypted:
                    try:
                        pdf_reader.decrypt("")
                    except Exception:
                        raise PDFProcessingError("This PDF is password-protected. Please upload an unlocked medical report.")

                metadata["page_count"] = len(pdf_reader.pages)
                page_texts = []
                for idx, page in enumerate(pdf_reader.pages):
                    text = page.extract_text() or ""
                    if text.strip():
                        page_texts.append(f"--- Page {idx + 1} ---\n" + text.strip())
                
                if page_texts:
                    extracted_text = "\n\n".join(page_texts)
                    metadata["extraction_method"] = "PyPDF2"
            except PDFProcessingError:
                raise
            except Exception as ex:
                raise PDFProcessingError(f"Failed to read the PDF document: {str(ex)}")

        # Validate extracted content
        cleaned_text = self.clean_medical_text(extracted_text)
        metadata["char_count"] = len(cleaned_text)
        metadata["word_count"] = len(cleaned_text.split())

        if metadata["char_count"] < self.min_char_count:
            metadata["is_scanned_warning"] = True
            raise PDFProcessingError(
                "Unable to extract readable text from the uploaded PDF. "
                "The file may be a scanned image-only PDF. Please provide a document with selectable digital text."
            )

        return cleaned_text, metadata

    @staticmethod
    def clean_medical_text(raw_text: str) -> str:
        """
        Normalize whitespace, eliminate non-printable characters, 
        and preserve medical value formatting (units, decimals, ranges).
        
        Args:
            raw_text: Unprocessed text from PDF extractor.
            
        Returns:
            Cleaned and normalized text.
        """
        if not raw_text:
            return ""

        # Normalize line endings
        text = raw_text.replace("\r\n", "\n").replace("\r", "\n")
        
        # Remove unusual control characters but preserve tabs and standard newlines
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]', '', text)
        
        # Consolidate multiple consecutive horizontal spaces to a single space
        text = re.sub(r'[ \t]+', ' ', text)
        
        # Consolidate excessive newlines (max 2 consecutive)
        text = re.sub(r'\n{3,}', '\n\n', text)
        
        return text.strip()


def extract_report(file_bytes: bytes, filename: str = "report.pdf") -> Tuple[str, Dict[str, Any]]:
    """Convenience helper function for single-call PDF processing."""
    processor = PDFProcessor()
    return processor.extract_text_and_metadata(file_bytes, filename)
