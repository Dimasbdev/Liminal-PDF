import { useState, useEffect, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';

function App() {
  const [isHovered, setIsHovered] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  // Tools configuration
  const TOOLS = {
    "word-to-pdf": {
      id: "word-to-pdf",
      title: "Word ke PDF",
      desc: "Ubah file Word (.doc, .docx) menjadi PDF secara rahasia dan aman.",
      accept: ".doc,.docx",
      multiple: false,
      dropTitle: "Tarik & Letakkan file Word di sini"
    },
    "merge-pdf": {
      id: "merge-pdf",
      title: "Gabungkan PDF",
      desc: "Satukan beberapa file PDF menjadi satu dokumen berurutan.",
      accept: ".pdf",
      multiple: true,
      dropTitle: "Tarik beberapa PDF untuk digabung"
    },
    "jpg-to-pdf": {
      id: "jpg-to-pdf",
      title: "JPG ke PDF",
      desc: "Ubah gambar JPG atau PNG menjadi dokumen PDF dengan mudah.",
      accept: "image/jpeg,image/png",
      multiple: true,
      dropTitle: "Tarik gambar (JPG/PNG) di sini"
    },
    "pdf-to-word": {
      id: "pdf-to-word",
      title: "PDF ke Word",
      desc: "Konversi dokumen PDF ke format Word yang dapat diedit.",
      accept: ".pdf",
      multiple: false,
      dropTitle: "Tarik & Letakkan file PDF di sini"
    },
    "split-pdf": {
      id: "split-pdf",
      title: "Pisah PDF",
      desc: "Ekstrak halaman tertentu dari PDF menjadi file terpisah.",
      accept: ".pdf",
      multiple: false,
      dropTitle: "Tarik & Letakkan file PDF di sini"
    },
    "compress-pdf": {
      id: "compress-pdf",
      title: "Kompres PDF",
      desc: "Kurangi ukuran file PDF tanpa banyak membuang kualitas.",
      accept: ".pdf",
      multiple: false,
      dropTitle: "Tarik & Letakkan file PDF di sini"
    }
  };

  const [activeTool, setActiveTool] = useState("word-to-pdf");

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  const processFile = async (files) => {
    if (!files || files.length === 0) return;
    setErrorMsg("");
    setIsConverting(true);
    
    try {
      if (activeTool === "word-to-pdf") {
        const file = files[0];
        if (!file.name.match(/\.(doc|docx)$/i)) throw new Error("Harap gunakan file Word (.doc/.docx)");
        
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("http://localhost:8000/convert/word-to-pdf", { method: "POST", body: formData });
        if (!res.ok) throw new Error((await res.json()).detail || "Gagal konversi. Pastikan Docker berjalan.");
        downloadBlob(await res.blob(), file.name.replace(/\.[^/.]+$/, "") + ".pdf");
      } 
      else if (activeTool === "merge-pdf") {
        const mergedPdf = await PDFDocument.create();
        for (let file of Array.from(files)) {
          if (file.type !== "application/pdf") throw new Error("Hanya file PDF yang didukung untuk fitur ini.");
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await PDFDocument.load(arrayBuffer);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach((page) => mergedPdf.addPage(page));
        }
        const pdfBytes = await mergedPdf.save();
        downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), "merged_document.pdf");
      }
      else if (activeTool === "jpg-to-pdf") {
        const pdf = await PDFDocument.create();
        for (let file of Array.from(files)) {
          if (!file.type.startsWith("image/")) throw new Error("Hanya file JPG/PNG yang didukung.");
          const arrayBuffer = await file.arrayBuffer();
          let image;
          if (file.type === "image/png") image = await pdf.embedPng(arrayBuffer);
          else image = await pdf.embedJpg(arrayBuffer);
          
          const page = pdf.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
        const pdfBytes = await pdf.save();
        downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), "images_converted.pdf");
      }
      else if (activeTool === "pdf-to-word") {
        const file = files[0];
        if (file.type !== "application/pdf") throw new Error("Harap gunakan file PDF.");
        
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("http://localhost:8000/convert/pdf-to-word", { method: "POST", body: formData });
        if (!res.ok) throw new Error((await res.json()).detail || "Gagal konversi ke Word. Pastikan Docker sudah selesai restart.");
        downloadBlob(await res.blob(), file.name.replace(/\.[^/.]+$/, "") + ".docx");
      }
      else if (activeTool === "compress-pdf") {
        const file = files[0];
        if (file.type !== "application/pdf") throw new Error("Harap gunakan file PDF.");
        
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("http://localhost:8000/convert/compress-pdf", { method: "POST", body: formData });
        if (!res.ok) throw new Error((await res.json()).detail || "Gagal kompresi. Pastikan Docker sudah selesai restart.");
        downloadBlob(await res.blob(), file.name.replace(/\.[^/.]+$/, "") + "_compressed.pdf");
      }
      else if (activeTool === "split-pdf") {
        const file = files[0];
        if (file.type !== "application/pdf") throw new Error("Harap gunakan file PDF.");
        
        const pageInput = window.prompt("Masukkan nomor halaman yang ingin diekstrak (contoh: 1):", "1");
        if (!pageInput) return;
        
        const pageNum = parseInt(pageInput, 10);
        if (isNaN(pageNum) || pageNum < 1) throw new Error("Nomor halaman tidak valid.");

        const arrayBuffer = await file.arrayBuffer();
        const srcPdf = await PDFDocument.load(arrayBuffer);
        
        if (pageNum > srcPdf.getPageCount()) throw new Error(`Halaman ${pageNum} tidak ditemukan (PDF ini hanya memiliki ${srcPdf.getPageCount()} halaman).`);

        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(srcPdf, [pageNum - 1]);
        newPdf.addPage(copiedPage);
        
        const pdfBytes = await newPdf.save();
        downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), `${file.name.replace(/\.[^/.]+$/, "")}_page_${pageNum}.pdf`);
      }
    } catch (e) {
      setErrorMsg(e.message);
    } finally {
      setIsConverting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsHovered(false);
    processFile(e.dataTransfer.files);
  };

  const currentTool = TOOLS[activeTool];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-primary text-primary dark:text-slate-100 font-sans selection:bg-secondary/20 transition-colors duration-300">
      
      {/* Navbar */}
      <nav className="flex justify-between items-center py-5 px-8 bg-white dark:bg-[#112240] border-b border-neutral/20 transition-colors duration-300">
        <div className="text-xl font-bold tracking-tight text-primary dark:text-white">Liminal PDF</div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <button 
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-lg bg-neutral/10 dark:bg-neutral/20 text-neutral dark:text-slate-200 hover:bg-neutral/20 transition-colors"
            title="Ganti Mode"
          >
            {isDark ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
          </button>
        </div>
      </nav>

      {/* Hero Dinamis */}
      <header className="text-center mt-20 mb-12 px-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-primary dark:text-white transition-colors duration-300">{currentTool.title}</h1>
        <p className="text-neutral dark:text-slate-300 text-lg transition-colors duration-300">{currentTool.desc}</p>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pb-20">
        
        {/* Dropzone Dinamis */}
        <div 
          className={`relative flex flex-col items-center justify-center p-16 mb-6 rounded-2xl border-2 border-dashed transition-all duration-300 bg-white dark:bg-[#112240]/40 ${
            isHovered ? 'border-tertiary shadow-[0_0_30px_rgba(197,160,89,0.15)] dark:shadow-[0_0_30px_rgba(197,160,89,0.05)]' : 'border-neutral/30 dark:border-neutral/40 hover:border-neutral/50 dark:hover:border-neutral/70'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsHovered(true); }}
          onDragLeave={() => setIsHovered(false)}
          onDrop={handleDrop}
        >
          {isConverting && (
            <div className="absolute inset-0 bg-white/80 dark:bg-[#112240]/80 rounded-2xl flex flex-col items-center justify-center z-10 backdrop-blur-sm">
              <svg className="animate-spin h-10 w-10 text-secondary mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-lg font-medium text-primary dark:text-white animate-pulse">Sedang Diproses...</span>
            </div>
          )}

          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            accept={currentTool.accept}
            multiple={currentTool.multiple}
            onChange={(e) => processFile(e.target.files)}
          />
          
          <div className="w-16 h-16 rounded-full bg-neutral/10 dark:bg-neutral/20 flex items-center justify-center mb-6">
             <svg className="w-8 h-8 text-neutral dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
             </svg>
          </div>
          <h2 className="text-2xl font-semibold mb-2 text-primary dark:text-white text-center">{currentTool.dropTitle}</h2>
          <p className="text-neutral dark:text-slate-300 mb-8 text-center">atau klik tombol di bawah</p>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-secondary text-white hover:bg-secondary/90 px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-secondary/30 transition-all"
          >
            Pilih Dokumen
          </button>
        </div>

        {errorMsg && (
          <div className="text-red-500 text-center font-medium mb-12 bg-red-50 dark:bg-red-900/20 py-3 rounded-lg border border-red-200 dark:border-red-800">
            {errorMsg}
          </div>
        )}
        {!errorMsg && <div className="mb-12"></div>}

        <h3 className="text-2xl font-bold mb-6 text-primary dark:text-white">Semua Alat</h3>
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard 
            isActive={activeTool === "word-to-pdf"}
            onClick={() => setActiveTool("word-to-pdf")}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />}
            title="Word ke PDF" desc="Konversi dokumen Word ke PDF."
          />
          <FeatureCard 
            isActive={activeTool === "pdf-to-word"}
            onClick={() => setActiveTool("pdf-to-word")}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />}
            title="PDF ke Word" desc="Konversi PDF kembali ke format Word."
          />
          <FeatureCard 
            isActive={activeTool === "merge-pdf"}
            onClick={() => setActiveTool("merge-pdf")}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />}
            title="Gabungkan PDF" desc="Satukan beberapa PDF jadi satu."
          />
          <FeatureCard 
            isActive={activeTool === "split-pdf"}
            onClick={() => setActiveTool("split-pdf")}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />}
            title="Pisah PDF" desc="Ekstrak halaman spesifik dari PDF."
          />
          <FeatureCard 
            isActive={activeTool === "jpg-to-pdf"}
            onClick={() => setActiveTool("jpg-to-pdf")}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />}
            title="JPG ke PDF" desc="Ubah gambar jadi dokumen PDF."
          />
          <FeatureCard 
            isActive={activeTool === "compress-pdf"}
            onClick={() => setActiveTool("compress-pdf")}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />}
            title="Kompres PDF" desc="Kurangi ukuran file PDF."
          />
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-neutral/20 py-8 px-8 flex flex-col md:flex-row justify-between items-center text-sm text-neutral dark:text-slate-300 gap-4 bg-white dark:bg-[#112240] transition-colors duration-300">
        <div className="flex flex-col md:flex-row items-center gap-4">
           <span className="font-bold text-primary dark:text-white text-base">Liminal PDF</span>
           <span className="text-center">© 2024 Liminal PDF. Precision document utility.</span>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc, onClick, isActive }) {
  return (
    <div 
      onClick={onClick}
      className={`p-6 rounded-2xl border cursor-pointer transition-all shadow-sm hover:shadow-md dark:shadow-none ${
        isActive 
          ? "border-secondary bg-secondary/5 dark:bg-secondary/10 dark:border-secondary shadow-secondary/10" 
          : "border-neutral/20 bg-white dark:bg-[#112240]/40 hover:border-neutral/40 dark:hover:bg-[#112240]/80 dark:hover:border-neutral/50"
      }`}
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${isActive ? "bg-secondary text-white" : "bg-[#E0F2FE] dark:bg-secondary/10 text-secondary"}`}>
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">{icon}</svg>
      </div>
      <h4 className="font-semibold text-lg mb-2 text-primary dark:text-white">{title}</h4>
      <p className="text-neutral dark:text-slate-300 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

export default App;
