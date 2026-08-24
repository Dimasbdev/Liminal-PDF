from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import subprocess
import os
import uuid
from pdf2docx import Converter

app = FastAPI(title="Liminal PDF API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMP_DIR = "/tmp/liminal_pdf"
os.makedirs(TEMP_DIR, exist_ok=True)

def cleanup_files(*paths):
    for p in paths:
        if os.path.exists(p):
            os.remove(p)

@app.get("/")
def root():
    return {"status": "ok"}

@app.post("/convert/word-to-pdf")
async def word_to_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if not file.filename.endswith((".doc", ".docx")):
        raise HTTPException(status_code=400, detail="Hanya file .doc/.docx yang diizinkan.")
    
    task_id = str(uuid.uuid4())
    input_path = os.path.join(TEMP_DIR, f"{task_id}_{file.filename}")
    output_dir = TEMP_DIR
    
    with open(input_path, "wb") as buffer:
        buffer.write(await file.read())
        
    try:
        cmd = ["libreoffice", "--headless", "--convert-to", "pdf", "--outdir", output_dir, input_path]
        subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        output_filename = os.path.splitext(os.path.basename(input_path))[0] + ".pdf"
        output_path = os.path.join(output_dir, output_filename)
        
        if not os.path.exists(output_path):
            raise HTTPException(status_code=500, detail="Gagal konversi ke PDF.")
            
        background_tasks.add_task(cleanup_files, input_path, output_path)
        return FileResponse(path=output_path, filename=file.filename.rsplit('.', 1)[0] + ".pdf", media_type="application/pdf")
    except Exception as e:
        background_tasks.add_task(cleanup_files, input_path)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/convert/pdf-to-word")
async def pdf_to_word(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Hanya file .pdf yang diizinkan.")
        
    task_id = str(uuid.uuid4())
    input_path = os.path.join(TEMP_DIR, f"{task_id}_{file.filename}")
    output_path = os.path.join(TEMP_DIR, f"{task_id}_output.docx")
    
    with open(input_path, "wb") as buffer:
        buffer.write(await file.read())
        
    try:
        cv = Converter(input_path)
        cv.convert(output_path, start=0, end=None)
        cv.close()
        
        background_tasks.add_task(cleanup_files, input_path, output_path)
        return FileResponse(path=output_path, filename=file.filename.rsplit('.', 1)[0] + ".docx", media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    except Exception as e:
        background_tasks.add_task(cleanup_files, input_path, output_path)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/convert/compress-pdf")
async def compress_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Hanya file .pdf yang diizinkan.")
        
    task_id = str(uuid.uuid4())
    input_path = os.path.join(TEMP_DIR, f"{task_id}_{file.filename}")
    output_path = os.path.join(TEMP_DIR, f"{task_id}_compressed.pdf")
    
    with open(input_path, "wb") as buffer:
        buffer.write(await file.read())
        
    try:
        # Menggunakan ghostscript (ebook level compression) untuk memangkas ukuran
        cmd = [
            "gs", "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.4",
            "-dPDFSETTINGS=/ebook", "-dNOPAUSE", "-dQUIET", "-dBATCH",
            f"-sOutputFile={output_path}", input_path
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        background_tasks.add_task(cleanup_files, input_path, output_path)
        return FileResponse(path=output_path, filename=file.filename.rsplit('.', 1)[0] + "_compressed.pdf", media_type="application/pdf")
    except Exception as e:
        background_tasks.add_task(cleanup_files, input_path, output_path)
        raise HTTPException(status_code=500, detail="Gagal kompresi PDF (Ghostscript error)")
