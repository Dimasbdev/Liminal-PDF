# Liminal PDF 📄⚡

A modern, privacy-focused, and elegant PDF tool suite for document manipulation and conversion.

## ✨ Features

- **Word to PDF** (`.doc`, `.docx` -> `.pdf`)
- **PDF to Word** (`.pdf` -> `.docx`)
- **Merge PDF** (Combine multiple PDF files into one)
- **Split PDF** (Extract specific pages)
- **JPG/PNG to PDF** (Convert images to PDF format)
- **Compress PDF** (Reduce PDF file sizes efficiently)

## 🛠 Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, pdf-lib
- **Backend**: Python 3.10+, FastAPI, LibreOffice Headless, Ghostscript, pdf2docx
- **Containerization**: Docker

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+) & npm
- Docker (for backend services like Word conversion & PDF compression)

---

### 1. Running the Backend (Docker)

To run the backend with LibreOffice and Ghostscript support:

```bash
cd backend
docker build -t liminal-pdf-backend .
docker run -p 8000:8000 liminal-pdf-backend
```

The API will be available at `http://localhost:8000`.

---

### 2. Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📁 Project Structure

```text
├── backend/            # FastAPI server & conversion services (Dockerized)
├── frontend/           # React + Vite client interface
├── context/            # Architecture, PRD, and Design docs
├── .gitignore          # Git exclusion rules
└── README.md           # Project documentation
```

---

## 🔒 Privacy

All client-side operations (Merge, Split, Image-to-PDF) are executed directly in the browser via `pdf-lib`. Server-side conversions immediately purge temporary files after processing.

---

## 📄 License

MIT License.
