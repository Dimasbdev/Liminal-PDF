import { useState, useRef } from 'react';
import { IconUpload, IconLoader2 } from '@tabler/icons-react';

export default function Dropzone({ currentTool, isConverting, onFilesSelected }) {
  const [isHovered, setIsHovered] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsHovered(false);
    onFilesSelected(e.dataTransfer.files);
  };

  return (
    <div 
      className={`relative flex flex-col items-center justify-center p-12 md:p-16 mb-6 rounded-3xl border-2 border-dashed transition-all duration-300 bg-white dark:bg-[#112240]/40 shadow-sm ${
        isHovered 
          ? 'border-secondary shadow-[0_0_35px_rgba(37,99,235,0.15)] dark:shadow-[0_0_35px_rgba(37,99,235,0.08)] bg-secondary/5' 
          : 'border-neutral/30 dark:border-neutral/40 hover:border-neutral/50 dark:hover:border-neutral/60'
      }`}
      onDragOver={(e) => { e.preventDefault(); setIsHovered(true); }}
      onDragLeave={() => setIsHovered(false)}
      onDrop={handleDrop}
    >
      {isConverting && (
        <div className="absolute inset-0 bg-white/85 dark:bg-[#112240]/85 rounded-3xl flex flex-col items-center justify-center z-10 backdrop-blur-sm">
          <IconLoader2 className="animate-spin h-12 w-12 text-secondary mb-4" stroke={2} />
          <span className="text-lg font-semibold text-primary dark:text-white animate-pulse">Sedang Memproses Dokumen...</span>
          <p className="text-xs text-neutral dark:text-slate-400 mt-1">Harap tunggu beberapa saat</p>
        </div>
      )}

      <input 
        type="file" 
        ref={fileInputRef}
        className="hidden" 
        accept={currentTool.accept}
        multiple={currentTool.multiple}
        onChange={(e) => onFilesSelected(e.target.files)}
      />
      
      <div className="w-16 h-16 rounded-2xl bg-secondary/10 dark:bg-secondary/20 text-secondary flex items-center justify-center mb-5">
        <div className="scale-150">
          {currentTool.icon}
        </div>
      </div>
      <h2 className="text-2xl font-bold mb-2 text-primary dark:text-white text-center">{currentTool.dropTitle}</h2>
      <p className="text-neutral dark:text-slate-400 mb-8 text-center text-sm">
        {currentTool.multiple ? "Pilih beberapa file sekaligus untuk diatur urutannya" : "Pilih 1 file dokumen"}
      </p>
      <button 
        onClick={() => fileInputRef.current?.click()}
        className="bg-secondary text-white hover:bg-secondary/90 active:scale-98 px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-secondary/25 transition-all flex items-center gap-2 cursor-pointer"
      >
        <IconUpload className="w-5 h-5" stroke={2} />
        <span>Pilih Dokumen</span>
      </button>
    </div>
  );
}
