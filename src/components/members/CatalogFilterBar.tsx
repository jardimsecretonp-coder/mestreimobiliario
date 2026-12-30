import React from 'react';
import { Search as SearchIcon, X, SlidersHorizontal } from 'lucide-react';

interface ModuleOption {
  id: string;
  title: string;
  order: number;
  lessonCount?: number;
}

interface CatalogFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedModuleId: string | null;
  onSelectModule: (moduleId: string | null) => void;
  modules: ModuleOption[];
}

export const CatalogFilterBar: React.FC<CatalogFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedModuleId,
  onSelectModule,
  modules,
}) => {
  return (
    <div className="py-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80 lg:w-96">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar aula (ex: prospecção, objeções, financiamento)..."
            className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#0F2942] rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Module Filter Controls */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 font-medium mr-1 flex-none">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Módulos:</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectModule(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer flex-none border ${
              selectedModuleId === null
                ? 'bg-[#0F2942] text-white border-[#0F2942]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            Todos
          </button>

          {modules.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectModule(m.id === selectedModuleId ? null : m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer flex-none border inline-flex items-center gap-1.5 ${
                selectedModuleId === m.id
                  ? 'bg-[#0F2942] text-white border-[#0F2942]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <span>{m.title.split('—')[0]?.trim() || `Módulo ${m.order}`}</span>
              {m.lessonCount !== undefined && m.lessonCount > 0 && (
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    selectedModuleId === m.id ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {m.lessonCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
