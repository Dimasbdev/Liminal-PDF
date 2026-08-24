import { useState, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import { IconAlertTriangle } from '@tabler/icons-react';

import { TOOLS, API_BASE } from './constants/tools';
import {
  MAX_FILE_SIZE,
  formatBytes,
  downloadBlob,
  generateUniqueId,
  sanitizeFilename,
  parseApiError,
  parsePageRange
} from './utils/fileHelpers';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import QuickToolSwitcher from './components/QuickToolSwitcher';
import Dropzone from './components/Dropzone';
import StagingPanel from './components/StagingPanel';
import SplitStudio from './components/SplitStudio';
import ToolGrid from './components/ToolGrid';

export default function App() {
  const [activeToolId, setActiveToolId] = useState("word-to-pdf");
  const [isDark, setIsDark] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [stagedFiles, setStagedFiles] = useState([]);
  const [splitConfig, setSplitConfig] = useState(null);

  const currentTool = TOOLS.find((t) => t.id === activeToolId) || TOOLS[0];

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const selectTool = (toolId, shouldScroll = false) => {
    stagedFiles.forEach((f) => {
      if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
    });
    setActiveToolId(toolId);
    setErrorMsg("");
    setStagedFiles([]);
    setSplitConfig(null);
    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle incoming files from Dropzone or File Input
  const handleIncomingFiles = async (rawFiles) => {
    if (!rawFiles || rawFiles.length === 0) return;
    setErrorMsg("");

    const fileList = Array.from(rawFiles);

    // Client-side File Size Validation (VULN-14)
    for (const file of fileList) {
      if (file.size > MAX_FILE_SIZE) {
        setErrorMsg(`File "${file.name}" melebihi batas ukuran maksimum 50 MB (${formatBytes(file.size)}).`);
        return;
      }
    }

    // Staging mode for Merge PDF
    if (activeToolId === "merge-pdf") {
      const newItems = [];
      for (const file of fileList) {
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
          setErrorMsg("Hanya file PDF yang didukung untuk fitur Gabungkan PDF.");
          return;
        }

        let pageCount = 1;
        try {
          const arrayBuffer = await file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer);
          pageCount = pdfDoc.getPageCount();
        } catch {
          pageCount = 1;
        }

        newItems.push({
          id: generateUniqueId(),
          file,
          name: sanitizeFilename(file.name),
          size: file.size,
          pages: pageCount
        });
      }
      setStagedFiles((prev) => [...prev, ...newItems]);
      return;
    }

    // Staging mode for JPG to PDF
    if (activeToolId === "jpg-to-pdf") {
      const newItems = [];
      for (const file of fileList) {
        if (!file.type.startsWith("image/")) {
          setErrorMsg("Hanya file gambar JPG/PNG yang didukung.");
          return;
        }
        newItems.push({
          id: generateUniqueId(),
          file,
          name: sanitizeFilename(file.name),
          size: file.size,
          pages: 1,
          previewUrl: URL.createObjectURL(file)
        });
      }
      setStagedFiles((prev) => [...prev, ...newItems]);
      return;
    }

    // Single-file direct tools
    processSingleFile(fileList[0]);
  };

  const processSingleFile = async (file) => {
    if (!file) return;
    setErrorMsg("");
    setIsConverting(true);

    try {
      if (activeToolId === "word-to-pdf") {
        if (!file.name.match(/\.(doc|docx)$/i)) throw new Error("Harap gunakan file Word (.doc/.docx)");
        
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`${API_BASE}/convert/word-to-pdf`, { method: "POST", body: formData });
        if (!res.ok) {
          throw new Error(await parseApiError(res, "Gagal konversi ke PDF. Pastikan backend aktif."));
        }
        
        const baseName = sanitizeFilename(file.name.replace(/\.[^/.]+$/, ""));
        downloadBlob(await res.blob(), `${baseName}.pdf`);
      } 
      else if (activeToolId === "pdf-to-word") {
        if (file.type !== "application/pdf") throw new Error("Harap gunakan file PDF.");
        
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch(`${API_BASE}/convert/pdf-to-word`, { method: "POST", body: formData });
        if (!res.ok) {
          throw new Error(await parseApiError(res, "Gagal konversi ke Word. Pastikan backend aktif."));
        }
        
        const baseName = sanitizeFilename(file.name.replace(/\.[^/.]+$/, ""));
        downloadBlob(await res.blob(), `${baseName}.docx`);
      }
      else if (activeToolId === "compress-pdf") {
        if (file.type !== "application/pdf") throw new Error("Harap gunakan file PDF.");
        
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch(`${API_BASE}/convert/compress-pdf`, { method: "POST", body: formData });
        if (!res.ok) {
          throw new Error(await parseApiError(res, "Gagal kompresi PDF. Pastikan backend aktif."));
        }
        
        const baseName = sanitizeFilename(file.name.replace(/\.[^/.]+$/, ""));
        downloadBlob(await res.blob(), `${baseName}_compressed.pdf`);
      }
      else if (activeToolId === "split-pdf") {
        if (file.type !== "application/pdf") throw new Error("Harap gunakan file PDF.");
        
        const arrayBuffer = await file.arrayBuffer();
        const srcPdf = await PDFDocument.load(arrayBuffer);
        const totalPages = srcPdf.getPageCount();
        
        if (totalPages === 0) throw new Error("File PDF kosong.");

        setSplitConfig({
          file,
          name: sanitizeFilename(file.name),
          size: file.size,
          totalPages,
          srcPdf,
          selectedPages: [1],
          rangeInput: "1"
        });
      }
    } catch (e) {
      if (e.message && e.message.includes("Failed to fetch")) {
        setErrorMsg("Gagal terhubung ke server Backend. Pastikan backend FastAPI sudah aktif.");
      } else {
        setErrorMsg(e.message || "Terjadi kesalahan saat memproses file.");
      }
    } finally {
      setIsConverting(false);
    }
  };

  // Staging helpers
  const moveFileUp = (index) => {
    if (index === 0) return;
    setStagedFiles((prev) => {
      const copy = [...prev];
      [copy[index - 1], copy[index]] = [copy[index], copy[index - 1]];
      return copy;
    });
  };

  const moveFileDown = (index) => {
    if (index === stagedFiles.length - 1) return;
    setStagedFiles((prev) => {
      const copy = [...prev];
      [copy[index + 1], copy[index]] = [copy[index], copy[index + 1]];
      return copy;
    });
  };

  const removeStagedFile = (index) => {
    setStagedFiles((prev) => {
      const target = prev[index];
      if (target && target.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const resetStagedFiles = () => {
    stagedFiles.forEach((f) => {
      if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
    });
    setStagedFiles([]);
  };

  const executeMergePDF = async () => {
    if (stagedFiles.length === 0) return;
    if (stagedFiles.length < 2) {
      setErrorMsg("Pilih minimal 2 file PDF untuk digabungkan.");
      return;
    }
    setErrorMsg("");
    setIsConverting(true);

    try {
      const mergedPdf = await PDFDocument.create();
      for (const item of stagedFiles) {
        const arrayBuffer = await item.file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const pdfBytes = await mergedPdf.save();
      downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), "merged_document.pdf");
      resetStagedFiles();
    } catch (e) {
      setErrorMsg("Gagal menggabungkan PDF: " + (e.message || "Terjadi kesalahan."));
    } finally {
      setIsConverting(false);
    }
  };

  const executeJpgToPDF = async () => {
    if (stagedFiles.length === 0) return;
    setErrorMsg("");
    setIsConverting(true);

    try {
      const pdf = await PDFDocument.create();
      for (const item of stagedFiles) {
        const arrayBuffer = await item.file.arrayBuffer();
        let image;
        if (item.file.type === "image/png") image = await pdf.embedPng(arrayBuffer);
        else image = await pdf.embedJpg(arrayBuffer);

        const page = pdf.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
      }
      const pdfBytes = await pdf.save();
      downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), "images_converted.pdf");
      resetStagedFiles();
    } catch (e) {
      setErrorMsg("Gagal mengubah gambar ke PDF: " + (e.message || "Terjadi kesalahan."));
    } finally {
      setIsConverting(false);
    }
  };

  const executeSplitPDF = async () => {
    if (!splitConfig) return;
    setErrorMsg("");

    const pagesToExtract = splitConfig.selectedPages.length > 0 
      ? splitConfig.selectedPages 
      : parsePageRange(splitConfig.rangeInput, splitConfig.totalPages);

    if (pagesToExtract.length === 0) {
      setErrorMsg("Pilih minimal 1 nomor halaman yang valid untuk diekstrak.");
      return;
    }

    setIsConverting(true);
    try {
      const newPdf = await PDFDocument.create();
      const pageIndices = pagesToExtract.map(p => p - 1);
      const copiedPages = await newPdf.copyPages(splitConfig.srcPdf, pageIndices);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      const pageSuffix = pagesToExtract.length === 1 
        ? `page_${pagesToExtract[0]}` 
        : `pages_${pagesToExtract.join('_')}`;
      
      const cleanBase = sanitizeFilename(splitConfig.name.replace(/\.[^/.]+$/, ""));
      downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), `${cleanBase}_${pageSuffix}.pdf`);
      setSplitConfig(null);
    } catch (e) {
      setErrorMsg("Gagal mengekstrak PDF: " + (e.message || "Terjadi kesalahan."));
    } finally {
      setIsConverting(false);
    }
  };

  const isStagingMode = stagedFiles.length > 0 && (activeToolId === "merge-pdf" || activeToolId === "jpg-to-pdf");

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-primary text-primary dark:text-slate-100 font-sans selection:bg-secondary/20 transition-colors duration-300">
      <Navbar 
        activeToolId={activeToolId} 
        onSelectTool={selectTool} 
        isDark={isDark} 
        onToggleDark={() => setIsDark(!isDark)} 
      />

      <main className="max-w-5xl mx-auto px-4 pt-12 pb-20">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3 text-primary dark:text-white transition-colors duration-300">
            {currentTool.title}
          </h1>
          <p className="text-neutral dark:text-slate-300 text-base md:text-lg max-w-xl mx-auto transition-colors duration-300">
            {currentTool.desc}
          </p>
        </header>

        <QuickToolSwitcher 
          activeToolId={activeToolId} 
          onSelectTool={selectTool} 
        />

        {/* Dynamic Center Work Area */}
        {splitConfig ? (
          <SplitStudio 
            splitConfig={splitConfig}
            setSplitConfig={setSplitConfig}
            isConverting={isConverting}
            onCancel={() => setSplitConfig(null)}
            onExecute={executeSplitPDF}
          />
        ) : isStagingMode ? (
          <StagingPanel 
            stagedFiles={stagedFiles}
            currentTool={currentTool}
            isConverting={isConverting}
            onMoveUp={moveFileUp}
            onMoveDown={moveFileDown}
            onRemove={removeStagedFile}
            onAddMoreFiles={handleIncomingFiles}
            onReset={resetStagedFiles}
            onExecute={activeToolId === "merge-pdf" ? executeMergePDF : executeJpgToPDF}
          />
        ) : (
          <Dropzone 
            currentTool={currentTool}
            isConverting={isConverting}
            onFilesSelected={handleIncomingFiles}
          />
        )}

        {/* Error Notification Alert */}
        {errorMsg && (
          <div className="flex items-center justify-center gap-2 text-red-600 dark:text-red-400 font-medium mb-12 bg-red-50 dark:bg-red-900/20 py-3.5 px-4 rounded-xl border border-red-200 dark:border-red-800 text-sm">
            <IconAlertTriangle className="w-5 h-5 shrink-0" stroke={2} />
            <span>{errorMsg}</span>
          </div>
        )}
        {!errorMsg && <div className="mb-12"></div>}

        <ToolGrid 
          activeToolId={activeToolId} 
          onSelectTool={selectTool} 
        />
      </main>

      <Footer />
    </div>
  );
}
