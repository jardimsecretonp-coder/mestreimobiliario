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
    <div className="sticky top-16 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/80 py-3 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80 lg:w-96">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar aula (ex: alimentação, jataí, manejo, caixa)..."
            className="w-full pl-10 pr-9 py-2 bg-zinc-900 border border-zinc-800 focus:border-amber-500 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <div className="hidden sm:flex items-center gap-1 text-xs text-zinc-500 font-medium mr-1 flex-none">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtrar:</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectModule(null)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex-none ${
              selectedModuleId === null
                ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
            }`}
          >
            Todos os Módulos
          </button>

          {modules.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectModule(m.id === selectedModuleId ? null : m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer flex-none ${
                selectedModuleId === m.id
                  ? 'bg-amber-500 text-zinc-950 font-semibold shadow-md shadow-amber-500/20'
                  : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
              }`}
            >
              {m.title.split('—')[0]?.trim() || `Módulo ${m.order}`}
              {m.lessonCount !== undefined && m.lessonCount > 0 && (
                <span className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${selectedModuleId === m.id ? 'bg-amber-600 text-amber-50' : 'bg-zinc-800 text-zinc-400'}`}>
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
