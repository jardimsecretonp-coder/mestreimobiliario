import React, { useState } from 'react';
import { Search, UserCheck, ShieldCheck, Clock } from 'lucide-react';
import { AffiliateLead } from '../types';

interface AffiliateLeadsTableProps {
  leads: AffiliateLead[];
  loading?: boolean;
}

export function AffiliateLeadsTable({ leads, loading }: AffiliateLeadsTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = leads.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Table Header / Filter */}
      <div className="p-5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60">
        <div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-white text-lg">Indicações Registradas</h3>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Pessoas que realizaram o pré-cadastro através do seu link exclusivo.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filtrar por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all"
          />
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div className="bg-amber-500/5 border-b border-amber-500/10 px-5 py-2.5 flex items-center gap-2 text-xs text-amber-300/80">
        <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
        <span>Em conformidade com a LGPD e privacidade dos alunos, são exibidos apenas o nome e a data do pré-cadastro.</span>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-950/80 border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400 font-semibold">
            <tr>
              <th className="py-3.5 px-6">Nome do Lead</th>
              <th className="py-3.5 px-6 text-right">Data do Pré-cadastro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {loading ? (
              <tr>
                <td colSpan={2} className="py-12 text-center text-zinc-500">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-amber-500 border-t-transparent mb-2"></div>
                  <p>Carregando indicações...</p>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={2} className="py-12 text-center text-zinc-500">
                  <Clock className="w-8 h-8 text-zinc-600 mx-auto mb-2 opacity-50" />
                  <p className="text-zinc-400 font-medium">Nenhuma indicação encontrada</p>
                  <p className="text-xs text-zinc-600 mt-1 max-w-sm mx-auto">
                    {searchTerm 
                      ? 'Nenhum lead com esse nome foi encontrado.' 
                      : 'Compartilhe o seu link de afiliado nas redes sociais, WhatsApp e grupos para começar a receber indicações.'}
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((lead, idx) => (
                <tr 
                  key={lead.id || idx}
                  className="hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">
                        {lead.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-zinc-100">{lead.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right font-mono text-zinc-400 text-xs">
                    {lead.createdAt}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/40 flex items-center justify-between text-xs text-zinc-500">
        <span>Mostrando <strong>{filtered.length}</strong> de <strong>{leads.length}</strong> {leads.length === 1 ? 'indicação' : 'indicações'}</span>
        <span className="text-emerald-400/90 flex items-center gap-1 font-medium">● Atribuição ativa</span>
      </div>
    </div>
  );
}
