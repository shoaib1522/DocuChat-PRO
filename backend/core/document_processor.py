from PyPDF2 import PdfReader
from docx import Document
import os
from typing import List, Tuple

class DocumentProcessor:
    """Extract text from various document formats"""

    @staticmethod
    def extract_pdf(file_path: str) -> str:
        """Extract text from PDF"""
        text = ""
        try:
            reader = PdfReader(file_path)
            for page in reader.pages:
                text += page.extract_text()
        except Exception as e:
            raise Exception(f"Error extracting PDF: {str(e)}")
        return text

    @staticmethod
    def extract_docx(file_path: str) -> str:
        """Extract text from DOCX"""
        text = ""
        try:
            doc = Document(file_path)
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
        except Exception as e:
            raise Exception(f"Error extracting DOCX: {str(e)}")
        return text

    @staticmethod
    def extract_txt(file_path: str) -> str:
        """Extract text from TXT"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        except Exception as e:
            raise Exception(f"Error extracting TXT: {str(e)}")

    @staticmethod
    def extract_text(file_path: str) -> str:
        """Extract text based on file extension"""
        ext = os.path.splitext(file_path)[1].lower()

        if ext == ".pdf":
            return DocumentProcessor.extract_pdf(file_path)
        elif ext == ".docx":
            return DocumentProcessor.extract_docx(file_path)
        elif ext == ".txt":
            return DocumentProcessor.extract_txt(file_path)
        else:
            raise Exception(f"Unsupported file format: {ext}")

    @staticmethod
    def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
        """Split text into overlapping chunks"""
        chunks = []
        start = 0

        while start < len(text):
            end = start + chunk_size
            chunk = text[start:end]
            chunks.append(chunk.strip())

            # Move start with overlap
            start = end - overlap

        return [chunk for chunk in chunks if chunk]  # Remove empty chunks

# Global instance
document_processor = DocumentProcessor()
