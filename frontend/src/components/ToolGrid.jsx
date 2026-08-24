import { IconArrowRight } from '@tabler/icons-react';
import { TOOLS } from '../constants/tools';

function FeatureCard({ icon, title, desc, onClick, isActive }) {
  return (
    <div 
      onClick={onClick}
      className={`group p-6 rounded-2xl border cursor-pointer transition-all duration-200 shadow-sm hover:shadow-md ${
        isActive 
          ? "border-secondary bg-secondary/5 dark:bg-secondary/10 ring-1 ring-secondary shadow-secondary/10" 
          : "border-neutral/20 bg-white dark:bg-[#112240]/40 hover:border-secondary/40 dark:hover:bg-[#112240]/80"
      }`}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-105 bg-secondary/10 dark:bg-secondary/20 text-secondary">
        {icon}
      </div>
      <h4 className="font-bold text-base mb-1.5 text-primary dark:text-white group-hover:text-secondary transition-colors">
        {title}
      </h4>
      <p className="text-neutral dark:text-slate-400 text-xs leading-relaxed mb-4">
        {desc}
      </p>
      <div className="flex items-center text-xs font-semibold text-secondary group-hover:translate-x-1 transition-transform">
        <span>{isActive ? "Sedang Aktif" : "Gunakan Alat"}</span>
        <IconArrowRight className="w-4 h-4 ml-1" stroke={2} />
      </div>
    </div>
  );
}

export default function ToolGrid({ activeToolId, onSelectTool }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-primary dark:text-white">Koleksi Semua Alat</h3>
          <p className="text-sm text-neutral dark:text-slate-400">Pilih alat yang Anda butuhkan untuk langsung mulai</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {TOOLS.map((tool) => (
          <FeatureCard 
            key={tool.id}
            isActive={tool.id === activeToolId}
            onClick={() => onSelectTool(tool.id, true)}
            icon={tool.icon}
            title={tool.title} 
            desc={tool.desc}
          />
        ))}
      </div>
    </section>
  );
}
