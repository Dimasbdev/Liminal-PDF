# API & Data Schema

*Note: No persistent database (SQL/NoSQL) is used in the MVP. State is transient.*

## 1. Backend REST API (FastAPI)

### 1.1. Convert Word to PDF
- **Endpoint**: `POST /api/v1/convert/word-to-pdf`
- **Headers**: `Content-Type: multipart/form-data`
- **Body**:
  - `file`: (Binary) The `.docx` or `.doc` file. Max 50MB.
- **Success Response** (200 OK):
  - **Headers**: `Content-Disposition: attachment; filename="converted.pdf"`, `Content-Type: application/pdf`
  - **Body**: Binary PDF stream.
- **Error Response** (400 Bad Request):
  ```json
  {
    "error": "Invalid file type. Only .doc and .docx are allowed."
  }
  ```
- **Error Response** (500 Internal Server Error):
  ```json
  {
    "error": "Conversion engine failed."
  }
  ```

## 2. Frontend State Schema (Zustand/React Context Draft)
```javascript
// State structure (Vanilla JS, No TypeScript)
const defaultState = {
  isDragging: false,
  selectedFiles: [], // Array of File objects
  conversionStatus: 'idle', // 'idle' | 'uploading' | 'processing' | 'done' | 'error'
  errorMessage: null
};
```
