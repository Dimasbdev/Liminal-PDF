import os
import shutil
import subprocess
from fastapi import HTTPException
from app.core.config import SUBPROCESS_TIMEOUT
from app.core.security import is_safe_path

def convert_word_to_pdf(input_path: str, output_dir: str) -> str:
    """Execute headless LibreOffice to convert Word document (.doc/.docx) to PDF."""
    if not is_safe_path(input_path, output_dir) or not is_safe_path(output_dir):
        raise HTTPException(status_code=400, detail="Akses path tidak diizinkan.")

    libre_bin = shutil.which("libreoffice") or shutil.which("soffice")
    if not libre_bin:
        raise HTTPException(
            status_code=500,
            detail="LibreOffice belum terpasang di server. Jalankan 'sudo apt install libreoffice-writer-nogui'."
        )

    cmd = [libre_bin, "--headless", "--convert-to", "pdf", "--outdir", output_dir, input_path]
    subprocess.run(cmd, check=True, timeout=SUBPROCESS_TIMEOUT, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

    output_filename = os.path.splitext(os.path.basename(input_path))[0] + ".pdf"
    output_path = os.path.join(output_dir, output_filename)

    if not os.path.exists(output_path) or not is_safe_path(output_path, output_dir):
        raise RuntimeError("Output PDF tidak ditemukan setelah proses konversi LibreOffice.")

    return output_path
