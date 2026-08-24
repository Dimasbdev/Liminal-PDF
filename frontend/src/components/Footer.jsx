export default function Footer() {
  return (
    <footer className="border-t border-neutral/15 py-8 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center text-sm text-neutral dark:text-slate-400 gap-4 bg-white dark:bg-[#112240] transition-colors duration-300">
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex items-center gap-2 font-bold text-primary dark:text-white text-base">
          <img 
            src="/logoliminal.webp" 
            alt="Liminal PDF Logo" 
            className="w-5 h-5 rounded object-contain shrink-0" 
          />
          <span>Liminal <span className="text-secondary">PDF</span></span>
        </div>
        <span className="hidden sm:inline text-neutral/30 dark:text-slate-600">|</span>
        <span className="text-center text-xs sm:text-sm">Privacy-first precision document suite.</span>
      </div>
      <div className="text-xs text-neutral/70 dark:text-slate-500">
        © 2026 Liminal PDF. All rights reserved.
      </div>
    </footer>
  );
}
