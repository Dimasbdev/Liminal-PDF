import { useState, useEffect, useRef } from 'react';
import { IconChevronDown, IconSun, IconMoon } from '@tabler/icons-react';
import { TOOLS } from '../constants/tools';

export default function Navbar({ activeToolId, onSelectTool, isDark, onToggleDark }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="sticky top-0 z-50 flex justify-between items-center py-3.5 px-4 md:px-12 bg-white/90 dark:bg-[#112240]/90 backdrop-blur-md border-b border-neutral/15 transition-colors duration-300">
      {/* Sisi Kiri: Brand / Logo */}
      <div 
        onClick={() => onSelectTool("word-to-pdf", true)}
        className="flex items-center gap-2.5 font-bold tracking-tight text-lg md:text-xl text-primary dark:text-white cursor-pointer select-none"
      >
        <img 
          src="/logoliminal.webp" 
          alt="Liminal PDF Logo" 
          className="w-8 h-8 rounded-lg object-contain shadow-sm shrink-0" 
        />
        <span>Liminal <span className="text-secondary">PDF</span></span>
      </div>

      {/* Sisi Kanan: 'Semua Alat' & Tombol Dark Mode */}
      <div className="flex items-center gap-2 md:gap-3">
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium text-primary/80 dark:text-slate-200 hover:text-primary dark:hover:text-white hover:bg-neutral/10 dark:hover:bg-neutral/20 transition-all cursor-pointer border border-neutral/15 md:border-transparent"
          >
            <span>Semua Alat</span>
            <IconChevronDown className={`w-4 h-4 transition-transform duration-200 ${isMenuOpen ? "rotate-180" : ""}`} stroke={2} />
          </button>

          {/* Backdrop for Mobile */}
          {isMenuOpen && (
            <div 
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden"
              onClick={() => setIsMenuOpen(false)}
            />
          )}

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <div className="fixed top-16 inset-x-4 max-w-sm mx-auto md:absolute md:top-full md:right-0 md:left-auto md:inset-x-auto md:mt-2 md:w-80 bg-white dark:bg-[#112240] rounded-2xl shadow-xl border border-neutral/20 p-2.5 z-50 animate-in fade-in zoom-in-95 md:zoom-in-100 duration-150">
              <div className="grid grid-cols-1 gap-1">
                {TOOLS.map((tool) => {
                  const isActive = tool.id === activeToolId;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => {
                        onSelectTool(tool.id, true);
                        setIsMenuOpen(false);
                      }}
                      className={`flex items-center gap-3 w-full p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                        isActive 
                          ? "bg-secondary text-white shadow-sm" 
                          : "hover:bg-neutral/10 dark:hover:bg-neutral/20 text-primary dark:text-slate-200"
                      }`}
                    >
                      <div className={`p-2 rounded-lg shrink-0 ${isActive ? "bg-white/20 text-white" : "bg-neutral/10 dark:bg-neutral/30 text-secondary"}`}>
                        {tool.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{tool.title}</div>
                        <p className={`text-xs truncate ${isActive ? "text-white/80" : "text-neutral dark:text-slate-400"}`}>{tool.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button 
          onClick={onToggleDark}
          className="p-2 rounded-xl bg-neutral/10 dark:bg-neutral/20 text-neutral dark:text-slate-200 hover:bg-neutral/20 transition-colors cursor-pointer"
          title="Ganti Mode Gelap/Terang"
          aria-label="Toggle Theme"
        >
          {isDark ? (
            <IconSun className="w-5 h-5 text-amber-300" stroke={2} />
          ) : (
            <IconMoon className="w-5 h-5 text-neutral" stroke={2} />
          )}
        </button>
      </div>
    </nav>
  );
}
