import os
import uuid
import logging
import subprocess
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks, Request
from fastapi.responses import FileResponse

from app.core.config import BASE_TEMP_DIR, DEFAULT_RATE_LIMIT
from app.core.security import limiter, sanitize_filename, is_safe_path
from app.utils.storage import save_upload_file_safely, cleanup_task_dir
from app.services.word_service import convert_word_to_pdf
from app.services.docx_service import convert_pdf_to_word
from app.services.compress_service import deep_compress_pdf

logger = logging.getLogger("liminal_pdf")
router = APIRouter(prefix="/convert", tags=["Conversions"])

@router.post("/word-to-pdf")
@limiter.limit(DEFAULT_RATE_LIMIT)
async def word_to_pdf(request: Request, background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    safe_name = sanitize_filename(file.filename)
    if not safe_name.lower().endswith((".doc", ".docx")):
        raise HTTPException(status_code=400, detail="Hanya file Word (.doc, .docx) yang diizinkan.")

    task_id = str(uuid.uuid4())
    task_dir = os.path.join(BASE_TEMP_DIR, task_id)
    os.makedirs(task_dir, exist_ok=True)

    input_path = os.path.join(task_dir, f"input_{safe_name}")
    if not is_safe_path(input_path, task_dir):
        cleanup_task_dir(task_dir)
        raise HTTPException(status_code=400, detail="Nama file tidak valid.")

    await save_upload_file_safely(file, input_path, expected_type="word")

    try:
        output_path = convert_word_to_pdf(input_path, task_dir)
        if not is_safe_path(output_path, task_dir):
            raise HTTPException(status_code=500, detail="Gagal memproses dokumen.")

        background_tasks.add_task(cleanup_task_dir, task_dir)
        download_name = os.path.splitext(safe_name)[0] + ".pdf"
        return FileResponse(
            path=output_path,
            filename=download_name,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{download_name}"'}
        )

    except subprocess.TimeoutExpired:
        background_tasks.add_task(cleanup_task_dir, task_dir)
        logger.error(f"Word-to-PDF timeout pada task {task_id}")
        raise HTTPException(status_code=504, detail="Proses konversi melebihi batas waktu (timeout).")
    except Exception as e:
        background_tasks.add_task(cleanup_task_dir, task_dir)
        logger.exception(f"Error Word-to-PDF pada task {task_id}: {e}")
        raise HTTPException(status_code=500, detail="Terjadi kesalahan saat mengonversi dokumen Word ke PDF.")

@router.post("/pdf-to-word")
@limiter.limit(DEFAULT_RATE_LIMIT)
async def pdf_to_word(request: Request, background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    safe_name = sanitize_filename(file.filename)
    if not safe_name.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Hanya file PDF (.pdf) yang diizinkan.")

    task_id = str(uuid.uuid4())
    task_dir = os.path.join(BASE_TEMP_DIR, task_id)
    os.makedirs(task_dir, exist_ok=True)

    input_path = os.path.join(task_dir, f"input_{safe_name}")
    output_path = os.path.join(task_dir, "output.docx")

    if not is_safe_path(input_path, task_dir) or not is_safe_path(output_path, task_dir):
        cleanup_task_dir(task_dir)
        raise HTTPException(status_code=400, detail="Nama file tidak valid.")

    await save_upload_file_safely(file, input_path, expected_type="pdf")

    try:
        convert_pdf_to_word(input_path, output_path)
        background_tasks.add_task(cleanup_task_dir, task_dir)
        download_name = os.path.splitext(safe_name)[0] + ".docx"
        return FileResponse(
            path=output_path,
            filename=download_name,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": f'attachment; filename="{download_name}"'}
        )
    except Exception as e:
        background_tasks.add_task(cleanup_task_dir, task_dir)
        logger.exception(f"Error PDF-to-Word pada task {task_id}: {e}")
        raise HTTPException(status_code=500, detail="Terjadi kesalahan saat mengonversi PDF ke Word.")

@router.post("/compress-pdf")
@limiter.limit(DEFAULT_RATE_LIMIT)
async def compress_pdf(request: Request, background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    safe_name = sanitize_filename(file.filename)
    if not safe_name.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Hanya file PDF (.pdf) yang diizinkan.")

    task_id = str(uuid.uuid4())
    task_dir = os.path.join(BASE_TEMP_DIR, task_id)
    os.makedirs(task_dir, exist_ok=True)

    input_path = os.path.join(task_dir, f"input_{safe_name}")
    output_path = os.path.join(task_dir, "compressed.pdf")

    if not is_safe_path(input_path, task_dir) or not is_safe_path(output_path, task_dir):
        cleanup_task_dir(task_dir)
        raise HTTPException(status_code=400, detail="Nama file tidak valid.")

    await save_upload_file_safely(file, input_path, expected_type="pdf")

    try:
        deep_compress_pdf(input_path, output_path, max_dimension=1400, quality=60)
        background_tasks.add_task(cleanup_task_dir, task_dir)
        download_name = os.path.splitext(safe_name)[0] + "_compressed.pdf"
        return FileResponse(
            path=output_path,
            filename=download_name,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{download_name}"'}
        )
    except Exception as e:
        background_tasks.add_task(cleanup_task_dir, task_dir)
        logger.exception(f"Error Compress-PDF pada task {task_id}: {e}")
        raise HTTPException(status_code=500, detail="Terjadi kesalahan saat mengompresi file PDF.")
