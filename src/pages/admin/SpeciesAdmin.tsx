import React from 'react';
import { Plus, Search, MoreVertical, Edit2 } from 'lucide-react';
import { mockSpecies } from '../../data/mock';
import { Species } from '../../types';

export default function SpeciesAdmin() {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Catálogo de Espécies</h1>
          <p className="text-zinc-500">Gerencie a enciclopédia de abelhas sem ferrão.</p>
        </div>
        <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 px-4 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" />
          Nova Espécie
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockSpecies.map((species: Species) => (
          <div key={species.id} className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden group">
            <div className="aspect-video bg-zinc-100 relative">
              <img src={species.image} alt={species.popularName} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="w-8 h-8 bg-white/90 backdrop-blur rounded flex items-center justify-center text-zinc-700 hover:text-amber-600 shadow-sm">
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-5">
              <span className="text-xs font-medium text-amber-600 italic mb-1 block">
                {species.scientificName}
              </span>
              <h3 className="text-lg font-bold text-zinc-900 mb-2">
                {species.popularName}
              </h3>
              <p className="text-sm text-zinc-500 line-clamp-2">
                {species.description}
              </p>
              <div className="mt-4 pt-4 border-t border-zinc-100 flex justify-between items-center">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-600">
                  Publicado
                </span>
                <button className="text-sm text-amber-600 font-medium hover:text-amber-700">
                  Editar Detalhes
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
