import os
from pdf2docx import Converter

def convert_pdf_to_word(input_path: str, output_path: str) -> str:
    """Convert PDF document to Microsoft Word (.docx) format."""
    cv = Converter(input_path)
    try:
        cv.convert(output_path, start=0, end=None)
    finally:
        cv.close()

    if not os.path.exists(output_path):
        raise RuntimeError("Output DOCX tidak ditemukan setelah konversi.")

    return output_path
