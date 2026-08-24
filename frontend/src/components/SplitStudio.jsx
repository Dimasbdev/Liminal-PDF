import {
  IconScissors,
  IconFileText,
  IconLoader2
} from '@tabler/icons-react';
import { formatBytes, parsePageRange } from '../utils/fileHelpers';

export default function SplitStudio({
  splitConfig,
  setSplitConfig,
  isConverting,
  onCancel,
  onExecute
}) {
  return (
    <div className="bg-white dark:bg-[#112240]/70 rounded-3xl p-6 md:p-8 border border-neutral/20 shadow-md mb-8 transition-all animate-in fade-in zoom-in-95 duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral/15">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-secondary/10 dark:bg-secondary/20 text-secondary flex items-center justify-center shrink-0">
            <IconScissors className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-primary dark:text-white">
              Pilih Halaman yang Ingin Dipisah
            </h2>
            <p className="text-neutral dark:text-slate-400 text-xs sm:text-sm mt-0.5 truncate max-w-md">
              {splitConfig.name} • {splitConfig.totalPages} Halaman • {formatBytes(splitConfig.size)}
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-secondary/10 dark:bg-secondary/20 text-secondary text-xs font-bold self-start sm:self-auto">
          <span>{splitConfig.selectedPages.length} Halaman Terpilih</span>
        </div>
      </div>

      {/* Quick Page Presets & Range Input */}
      <div className="my-6 space-y-4">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral/80 dark:text-slate-300">
            Ketik Nomor / Rentang Halaman:
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={splitConfig.rangeInput}
              onChange={(e) => {
                const val = e.target.value;
                const parsed = parsePageRange(val, splitConfig.totalPages);
                setSplitConfig(prev => ({ ...prev, rangeInput: val, selectedPages: parsed }));
              }}
              placeholder={`Contoh: 1, 3-5, ${splitConfig.totalPages}`}
              className="flex-1 px-4 py-3 rounded-xl border border-neutral/20 dark:border-neutral/30 bg-[#F8FAFC] dark:bg-[#0A192F]/60 text-primary dark:text-white text-sm focus:outline-none focus:border-secondary transition-all"
            />
          </div>
          <p className="text-xs text-neutral dark:text-slate-400">
            Format yang didukung: <span className="font-semibold text-secondary">1</span> (halaman tunggal), <span className="font-semibold text-secondary">1-4</span> (rentang), atau <span className="font-semibold text-secondary">1, 3, 5</span> (beberapa halaman sekaligus).
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-neutral dark:text-slate-400">Pilihan Cepat:</span>
          <button
            type="button"
            onClick={() => {
              setSplitConfig(prev => ({ ...prev, rangeInput: "1", selectedPages: [1] }));
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral/10 dark:bg-neutral/20 hover:bg-secondary/15 hover:text-secondary text-primary dark:text-slate-200 transition-all cursor-pointer"
          >
            Halaman 1 Saja
          </button>
          <button
            type="button"
            onClick={() => {
              const all = Array.from({ length: splitConfig.totalPages }, (_, i) => i + 1);
              setSplitConfig(prev => ({ ...prev, rangeInput: `1-${splitConfig.totalPages}`, selectedPages: all }));
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral/10 dark:bg-neutral/20 hover:bg-secondary/15 hover:text-secondary text-primary dark:text-slate-200 transition-all cursor-pointer"
          >
            Semua Halaman (1-{splitConfig.totalPages})
          </button>
          {splitConfig.totalPages > 1 && (
            <button
              type="button"
              onClick={() => {
                const odd = Array.from({ length: splitConfig.totalPages }, (_, i) => i + 1).filter(n => n % 2 !== 0);
                setSplitConfig(prev => ({ ...prev, rangeInput: odd.join(', '), selectedPages: odd }));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral/10 dark:bg-neutral/20 hover:bg-secondary/15 hover:text-secondary text-primary dark:text-slate-200 transition-all cursor-pointer"
            >
              Halaman Ganjil
            </button>
          )}
          {splitConfig.totalPages > 1 && (
            <button
              type="button"
              onClick={() => {
                const even = Array.from({ length: splitConfig.totalPages }, (_, i) => i + 1).filter(n => n % 2 === 0);
                setSplitConfig(prev => ({ ...prev, rangeInput: even.join(', '), selectedPages: even }));
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral/10 dark:bg-neutral/20 hover:bg-secondary/15 hover:text-secondary text-primary dark:text-slate-200 transition-all cursor-pointer"
            >
              Halaman Genap
            </button>
          )}
        </div>

        {/* Visual Interactive Page Grid */}
        {splitConfig.totalPages <= 30 && (
          <div className="pt-3">
            <div className="text-xs font-bold uppercase tracking-wider text-neutral/80 dark:text-slate-300 mb-2.5">
              Atau Klik Langsung Lembar Halaman:
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
              {Array.from({ length: splitConfig.totalPages }, (_, i) => i + 1).map((pageNum) => {
                const isSelected = splitConfig.selectedPages.includes(pageNum);
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => {
                      let newSelected;
                      if (isSelected) {
                        newSelected = splitConfig.selectedPages.filter(p => p !== pageNum);
                      } else {
                        newSelected = [...splitConfig.selectedPages, pageNum].sort((a, b) => a - b);
                      }
                      setSplitConfig(prev => ({
                        ...prev,
                        selectedPages: newSelected,
                        rangeInput: newSelected.join(', ')
                      }));
                    }}
                    className={`aspect-3/4 rounded-xl flex flex-col items-center justify-center p-2 text-xs font-bold transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-secondary text-white border-secondary shadow-md shadow-secondary/25 scale-105"
                        : "bg-[#F8FAFC] dark:bg-[#0A192F]/60 text-neutral dark:text-slate-300 border-neutral/20 hover:border-secondary/50"
                    }`}
                  >
                    <IconFileText className="w-5 h-5 mb-1 opacity-80" />
                    <span>#{pageNum}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-neutral/15">
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-auto px-5 py-3 rounded-xl border border-neutral/20 dark:border-neutral/30 hover:border-red-400 text-neutral hover:text-red-500 text-sm font-medium transition-colors cursor-pointer"
        >
          Batal / Pilih File Lain
        </button>

        <button
          type="button"
          onClick={onExecute}
          disabled={isConverting || splitConfig.selectedPages.length === 0}
          className="w-full sm:w-auto bg-secondary text-white hover:bg-secondary/90 active:scale-98 px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2 cursor-pointer text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isConverting ? (
            <>
              <IconLoader2 className="w-5 h-5 animate-spin" />
              <span>Sedang Mengekstrak...</span>
            </>
          ) : (
            <>
              <IconScissors className="w-5 h-5" />
              <span>Ekstrak {splitConfig.selectedPages.length} Halaman (.pdf)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
