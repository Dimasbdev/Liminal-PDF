# Product Requirements Document (PRD)

## 1. Product Overview
**Name**: Liminal PDF
**Vision**: A fast, elegant, and privacy-respecting PDF manipulation tool. Starts as a personal utility but scalable to a public SaaS.

## 2. Target Audience
Users needing quick document conversions on mobile or desktop without navigating ad-heavy, ugly public converter sites.

## 3. MVP Feature Scope
### 3.1. Client-Side Features (Zero-Server Cost)
- **Merge PDF**: Combine multiple PDFs into one. Users can drag to reorder.
- **Image to PDF**: Convert JPG/PNG to PDF. Options for fit/fill page.
- *Tech*: Implemented entirely in browser using `pdf-lib`.

### 3.2. Server-Side Features
- **Word to PDF**: Convert `.doc`, `.docx` to `.pdf`.
- **PDF to Word**: (Stretch Goal for MVP, depends on LibreOffice accuracy).
- *Tech*: Document sent to VPS, converted via LibreOffice headless, returned instantly.

## 4. Non-Functional Requirements
- **Performance**: Initial page load under 1.5s (Vercel CDN).
- **Responsiveness**: Fully usable on mobile screens (Tailwind styling).
- **Privacy**: Uploaded files on server must be deleted immediately after conversion. No logs of file contents.
