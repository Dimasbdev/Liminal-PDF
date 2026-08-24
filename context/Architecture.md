# System Architecture: Liminal PDF

## 1. High-Level Architecture
Liminal PDF uses a decoupled client-server architecture.
- **Frontend (Client)**: Single Page Application (SPA) built with React + Vite, deployed on Vercel. Handles UI, routing, and client-side processing (e.g., Merge PDF) using `pdf-lib`.
- **Backend (API)**: Python (FastAPI) application containerized with Docker, deployed on a DigitalOcean VPS. Handles CPU-intensive tasks like Word to PDF conversion using LibreOffice and Python document libraries.

## 2. Directory Structure (Scalable)
```text
liminal-pdf/
├── frontend/                # Vite + React App (No TS)
│   ├── src/
│   │   ├── components/      # Global reusable UI (Buttons, Navbar, Layout)
│   │   ├── features/        # Feature-based split (pdf-merge, word-to-pdf)
│   │   │   ├── pdf-merge/   # Components and logic specific to merging
│   │   │   └── convert/     # Components and logic specific to conversion
│   │   ├── pages/           # Route components (Home, ConvertPage, MergePage)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utility functions (axios config, pdf-lib wrappers)
│   │   ├── store/           # Global state management
│   │   └── styles/          # Tailwind config and entry CSS
│   └── public/              # Static assets (Favicon, etc.)
└── backend/                 # FastAPI App (Python)
    ├── app/
    │   ├── api/
    │   │   └── routes/      # API endpoints (e.g., convert.py)
    │   ├── core/            # Config, security, and error handlers
    │   ├── services/        # Business logic (LibreOffice/PyPDF wrappers)
    │   └── utils/           # Helpers (file cleanup, validation)
    ├── main.py              # App entrypoint
    ├── requirements.txt     # Python dependencies
    └── Dockerfile           # Multi-stage Docker build for Python + LibreOffice
```

## 3. Data Flow (Server-Side Conversion)
1. User uploads `document.docx` via React Dropzone.
2. Frontend sends `POST /api/convert/word-to-pdf` (multipart/form-data) to VPS.
3. FastAPI Backend saves file to `/tmp`.
4. FastAPI spawns LibreOffice CLI process: `soffice --headless --convert-to pdf /tmp/document.docx` (or uses Python bindings).
5. FastAPI streams resulting `.pdf` back to Frontend via `FileResponse`.
6. Frontend triggers browser download.
7. Backend deletes files from `/tmp`.
