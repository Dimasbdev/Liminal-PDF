import { useRef } from 'react';
import {
  IconStack2,
  IconPhoto,
  IconFileText,
  IconFileCheck,
  IconArrowUp,
  IconArrowDown,
  IconTrash,
  IconPlus,
  IconLoader2
} from '@tabler/icons-react';
import { formatBytes } from '../utils/fileHelpers';

export default function StagingPanel({
  stagedFiles,
  currentTool,
  isConverting,
  onMoveUp,
  onMoveDown,
  onRemove,
  onAddMoreFiles,
  onReset,
  onExecute
}) {
  const addMoreInputRef = useRef(null);
  const isImageMode = currentTool?.id === "jpg-to-pdf";
  const totalPagesCount = stagedFiles.reduce((acc, curr) => acc + (curr.pages || 1), 0);

  return (
    <div className="bg-white dark:bg-[#112240]/70 rounded-3xl p-6 md:p-8 border border-neutral/20 shadow-md mb-8 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral/15">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-primary dark:text-white flex items-center gap-2">
            {isImageMode ? <IconPhoto className="text-secondary" /> : <IconStack2 className="text-secondary" />}
            <span>{isImageMode ? "Atur Urutan Gambar" : "Atur Urutan Dokumen"}</span>
          </h2>
          <p className="text-neutral dark:text-slate-400 text-sm mt-1">
            {isImageMode
              ? "Sesuaikan urutan gambar yang akan dikonversi menjadi lembar halaman PDF."
              : "Gunakan tombol panah untuk menyesuaikan urutan dokumen sebelum digabung."}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-secondary/10 dark:bg-secondary/20 text-secondary text-xs font-bold self-start sm:self-auto">
          <IconFileCheck className="w-4 h-4" />
          <span>
            {isImageMode 
              ? `${stagedFiles.length} Gambar` 
              : `${stagedFiles.length} File (${totalPagesCount} Halaman Total)`}
          </span>
        </div>
      </div>

      {/* Staged File List Cards */}
      <div className="space-y-3 my-6">
        {stagedFiles.map((item, index) => (
          <div 
            key={item.id}
            className="flex items-center justify-between p-4 rounded-2xl border border-neutral/15 dark:border-neutral/30 bg-[#F8FAFC] dark:bg-[#0A192F]/60 hover:border-secondary/40 transition-all gap-3"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <span className="w-7 h-7 rounded-lg bg-secondary/15 dark:bg-secondary/30 text-secondary font-bold text-xs flex items-center justify-center shrink-0">
                #{index + 1}
              </span>

              {item.previewUrl ? (
                <img src={item.previewUrl} alt={item.name} className="w-10 h-10 object-cover rounded-lg border border-neutral/20 shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <IconFileText className="w-5 h-5" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-sm text-primary dark:text-slate-100 truncate">{item.name}</h4>
                <p className="text-xs text-neutral dark:text-slate-400 mt-0.5">
                  {!isImageMode && item.pages ? `${item.pages} Halaman • ` : ""}{formatBytes(item.size)}
                </p>
              </div>
            </div>

            {/* Reordering and Delete Actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => onMoveUp(index)}
                disabled={index === 0}
                className={`p-2 rounded-lg transition-all ${
                  index === 0 
                    ? "text-neutral/30 dark:text-slate-600 cursor-not-allowed" 
                    : "text-neutral dark:text-slate-300 hover:bg-neutral/10 dark:hover:bg-neutral/20 hover:text-primary dark:hover:text-white cursor-pointer"
                }`}
                title="Pindah ke Atas"
              >
                <IconArrowUp className="w-4 h-4" stroke={2.5} />
              </button>

              <button
                onClick={() => onMoveDown(index)}
                disabled={index === stagedFiles.length - 1}
                className={`p-2 rounded-lg transition-all ${
                  index === stagedFiles.length - 1 
                    ? "text-neutral/30 dark:text-slate-600 cursor-not-allowed" 
                    : "text-neutral dark:text-slate-300 hover:bg-neutral/10 dark:hover:bg-neutral/20 hover:text-primary dark:hover:text-white cursor-pointer"
                }`}
                title="Pindah ke Bawah"
              >
                <IconArrowDown className="w-4 h-4" stroke={2.5} />
              </button>

              <button
                onClick={() => onRemove(index)}
                className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 transition-all cursor-pointer ml-1"
                title="Hapus dari Daftar"
              >
                <IconTrash className="w-4 h-4" stroke={2} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-neutral/15">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input 
            type="file" 
            ref={addMoreInputRef}
            className="hidden" 
            accept={currentTool.accept}
            multiple={true}
            onChange={(e) => onAddMoreFiles(e.target.files)}
          />
          <button
            onClick={() => addMoreInputRef.current?.click()}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral/20 dark:border-neutral/30 hover:border-secondary text-primary dark:text-slate-200 hover:text-secondary text-sm font-medium transition-all cursor-pointer"
          >
            <IconPlus className="w-4 h-4" />
            <span>{isImageMode ? "Tambah Gambar Lain" : "Tambah File Lain"}</span>
          </button>

          <button
            onClick={onReset}
            className="px-4 py-2.5 rounded-xl text-neutral hover:text-red-500 text-sm font-medium transition-colors cursor-pointer"
          >
            Reset
          </button>
        </div>

        <button
          onClick={onExecute}
          disabled={isConverting || stagedFiles.length === 0}
          className="w-full sm:w-auto bg-secondary text-white hover:bg-secondary/90 active:scale-98 px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2 cursor-pointer text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isConverting ? (
            <>
              <IconLoader2 className="w-5 h-5 animate-spin" />
              <span>{isImageMode ? "Sedang Mengonversi..." : "Sedang Menggabungkan..."}</span>
            </>
          ) : (
            <>
              {isImageMode ? <IconPhoto className="w-5 h-5" /> : <IconStack2 className="w-5 h-5" />}
              <span>
                {isImageMode 
                  ? `Konversi ke PDF (${stagedFiles.length})` 
                  : `Gabungkan Dokumen (${stagedFiles.length})`}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
