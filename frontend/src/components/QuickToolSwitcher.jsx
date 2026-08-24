import { TOOLS } from '../constants/tools';

export default function QuickToolSwitcher({ activeToolId, onSelectTool }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto pb-2 scrollbar-none px-1">
        {TOOLS.map((tool) => {
          const isActive = tool.id === activeToolId;
          return (
            <button
              key={tool.id}
              onClick={() => onSelectTool(tool.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
                isActive
                  ? "bg-secondary text-white shadow-lg shadow-secondary/25 scale-102"
                  : "bg-white dark:bg-[#112240]/60 text-primary dark:text-slate-300 border border-neutral/15 hover:border-secondary/40 hover:bg-white/80 dark:hover:bg-[#112240]"
              }`}
            >
              <span className={isActive ? "text-white" : "text-secondary"}>
                {tool.icon}
              </span>
              <span>{tool.shortTitle}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
