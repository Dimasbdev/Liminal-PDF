import os
import shutil
import time
import logging
from fastapi import UploadFile, HTTPException
from app.core.config import BASE_TEMP_DIR, MAX_FILE_SIZE
from app.core.security import is_safe_path

logger = logging.getLogger("liminal_pdf")

async def save_upload_file_safely(
    file: UploadFile,
    destination_path: str,
    expected_type: str = "any",
    max_size: int = MAX_FILE_SIZE
):
    """Stream file to disk with strict size limit and magic bytes verification."""
    total_bytes = 0
    chunk_size = 64 * 1024  # 64 KB chunks
    first_chunk = None

    try:
        with open(destination_path, "wb") as buffer:
            while True:
                chunk = await file.read(chunk_size)
                if not chunk:
                    break
                if first_chunk is None:
                    first_chunk = chunk
                total_bytes += len(chunk)
                if total_bytes > max_size:
                    raise HTTPException(
                        status_code=413,
                        detail=f"Ukuran file melebihi batas maksimum ({max_size // (1024 * 1024)} MB)."
                    )
                buffer.write(chunk)

        if not first_chunk or total_bytes == 0:
            raise HTTPException(status_code=400, detail="File yang diunggah kosong.")

        # Magic Bytes Validation
        if expected_type == "pdf" and not first_chunk.startswith(b"%PDF"):
            raise HTTPException(status_code=400, detail="File bukan dokumen PDF yang valid.")
        elif expected_type == "word" and not (first_chunk.startswith(b"PK\x03\x04") or first_chunk.startswith(b"\xd0\xcf\x11\xe0")):
            raise HTTPException(status_code=400, detail="File bukan dokumen Word (.doc/.docx) yang valid.")

    except Exception:
        if os.path.exists(destination_path):
            os.remove(destination_path)
        raise

def cleanup_task_dir(task_dir: str):
    """Clean up isolated task directory completely."""
    try:
        if task_dir and is_safe_path(task_dir) and os.path.exists(task_dir):
            shutil.rmtree(task_dir, ignore_errors=True)
    except Exception as e:
        logger.warning(f"Gagal membersihkan direktori {task_dir}: {e}")

def cleanup_stale_temp_dirs(max_age_seconds: int = 3600):
    """Clean up any orphaned temporary directories older than max_age_seconds."""
    now = time.time()
    try:
        if os.path.exists(BASE_TEMP_DIR):
            for entry in os.scandir(BASE_TEMP_DIR):
                if entry.is_dir():
                    try:
                        mtime = entry.stat().st_mtime
                        if now - mtime > max_age_seconds:
                            shutil.rmtree(entry.path, ignore_errors=True)
                    except Exception:
                        pass
    except Exception as e:
        logger.warning(f"Error saat membersihkan file sementara lama: {e}")
