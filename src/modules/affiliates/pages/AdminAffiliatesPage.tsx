import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Plus, 
  Search, 
  Copy, 
  Check, 
  ExternalLink, 
  Edit2, 
  Trash2, 
  Power, 
  Download,
  Users, 
  MousePointerClick,
  Link2,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Affiliate } from '../types';
import { getAllAffiliates, setAffiliateStatus, deleteAffiliate, formatAffiliateDate } from '../affiliateService';
import { buildAffiliateLink } from '../affiliateTracker';
import { AffiliateModalForm } from '../components/AffiliateModalForm';
import { collection, query, where, getCountFromServer } from 'firebase/firestore';
import { db } from '../../../lib/firebase';

export default function AdminAffiliatesPage() {
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [leadsCountMap, setLeadsCountMap] = useState<Record<string, number>>({});
  const [clicksCountMap, setClicksCountMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [affiliateToEdit, setAffiliateToEdit] = useState<Affiliate | null>(null);

  const fetchAffiliates = async () => {
    setLoading(true);
    try {
      const list = await getAllAffiliates();
      setAffiliates(list);

      // Async fetch lead & click counts per affiliate
      const leadsCounts: Record<string, number> = {};
      const clicksCounts: Record<string, number> = {};

      await Promise.all(
        list.map(async (aff) => {
          try {
            const qLeads = query(collection(db, 'leads'), where('affiliateId', '==', aff.id));
            const snapLeads = await getCountFromServer(qLeads);
            leadsCounts[aff.id] = snapLeads.data().count;

            const qClicks = query(collection(db, 'affiliateClicks'), where('affiliateId', '==', aff.id));
            const snapClicks = await getCountFromServer(qClicks);
            clicksCounts[aff.id] = snapClicks.data().count;
          } catch (e) {
            // fallback
            leadsCounts[aff.id] = aff.totalLeads || 0;
            clicksCounts[aff.id] = aff.totalClicks || 0;
          }
        })
      );

      setLeadsCountMap(leadsCounts);
      setClicksCountMap(clicksCounts);
    } catch (err) {
      console.error('[AdminAffiliatesPage] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAffiliates();
  }, []);

  const handleCopyLink = async (aff: Affiliate) => {
    const link = buildAffiliateLink(aff.code);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(aff.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setCopiedId(aff.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handleToggleStatus = async (aff: Affiliate) => {
    const newStatus = aff.status === 'active' ? 'inactive' : 'active';
    try {
      await setAffiliateStatus(aff.id, newStatus);
      setAffiliates(prev => prev.map(a => a.id === aff.id ? { ...a, status: newStatus } : a));
    } catch (err) {
      alert('Erro ao atualizar status do afiliado.');
    }
  };

  const handleDelete = async (aff: Affiliate) => {
    const confirm = window.confirm(`Tem certeza que deseja excluir o afiliado "${aff.name}" (${aff.code})?`);
    if (!confirm) return;

    try {
      await deleteAffiliate(aff.id);
      setAffiliates(prev => prev.filter(a => a.id !== aff.id));
    } catch (err) {
      alert('Erro ao excluir afiliado.');
    }
  };

  const exportCSV = () => {
    if (affiliates.length === 0) return;
    const headers = ['Nome', 'Email', 'Código', 'Status', 'Pré-cadastros', 'Cliques', 'Link', 'Criado Em'];
    const rows = affiliates.map(a => [
      `"${a.name}"`,
      `"${a.email}"`,
      `"${a.code}"`,
      `"${a.status}"`,
      leadsCountMap[a.id] || 0,
      clicksCountMap[a.id] || 0,
      `"${buildAffiliateLink(a.code)}"`,
      `"${formatAffiliateDate(a.createdAt)}"`
    ]);

    const content = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `afiliados-mestre-abelheiro-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = affiliates.filter(a =>
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalAllLeads = Object.values(leadsCountMap).reduce((acc, curr) => acc + curr, 0);
  const totalAllClicks = Object.values(clicksCountMap).reduce((acc, curr) => acc + curr, 0);

  return (
    <div className="animate-in fade-in duration-300 pb-20 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-zinc-900">Gerenciamento de Afiliados</h1>
            <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              Módulo Ativo
            </span>
          </div>
          <p className="text-zinc-500 text-sm mt-0.5">
            Cadastre parceiros, gere links personalizados de indicação e acompanhe os pré-cadastros.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            disabled={affiliates.length === 0}
            className="px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-sm font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>

          <button
            onClick={() => {
              setAffiliateToEdit(null);
              setIsModalOpen(true);
            }}
            className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-2 shadow-sm shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Afiliado</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Total de Afiliados</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900">{affiliates.length}</div>
          <div className="text-xs text-zinc-400 mt-1">
            {affiliates.filter(a => a.status === 'active').length} ativos no momento
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Pré-cadastros por Afiliados</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900">{totalAllLeads}</div>
          <div className="text-xs text-zinc-400 mt-1">Indicações diretas atribuídas</div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Cliques nos Links</span>
            <MousePointerClick className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900">{totalAllClicks}</div>
          <div className="text-xs text-zinc-400 mt-1">Tráfego gerado pela rede de parceiros</div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
        {/* Table Filters */}
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-50/50">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, email ou código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
            />
          </div>

          <button
            onClick={fetchAffiliates}
            disabled={loading}
            className="text-xs text-zinc-600 hover:text-zinc-900 flex items-center gap-1.5 self-end sm:self-auto py-1 px-2 rounded-lg hover:bg-zinc-100 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-500' : ''}`} />
            <span>Atualizar lista</span>
          </button>
        </div>

        {/* Table List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-500 font-semibold">
              <tr>
                <th className="py-3 px-6">Afiliado</th>
                <th className="py-3 px-6">Código / Link</th>
                <th className="py-3 px-6 text-center">Status</th>
                <th className="py-3 px-6 text-center">Indicações</th>
                <th className="py-3 px-6 text-center">Cliques</th>
                <th className="py-3 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-amber-500 border-t-transparent mb-2"></div>
                    <p>Carregando afiliados...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400">
                    <UserCheck className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
                    <p className="font-semibold text-zinc-600">Nenhum afiliado cadastrado ainda</p>
                    <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                      Clique no botão "Novo Afiliado" acima para criar o primeiro parceiro de divulgação.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((aff) => {
                  const link = buildAffiliateLink(aff.code);
                  const isCopied = copiedId === aff.id;
                  const leads = leadsCountMap[aff.id] || 0;
                  const clicks = clicksCountMap[aff.id] || 0;

                  return (
                    <tr key={aff.id} className="hover:bg-zinc-50/70 transition-colors">
                      {/* Name & Email */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center shrink-0">
                            {aff.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-900">{aff.name}</div>
                            <div className="text-xs text-zinc-500">{aff.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Code & Link with Copy */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-mono bg-zinc-100 text-zinc-800 text-xs px-2 py-1 rounded font-semibold border border-zinc-200">
                            {aff.code}
                          </span>
                          <button
                            onClick={() => handleCopyLink(aff)}
                            className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                              isCopied 
                                ? 'bg-green-50 border-green-300 text-green-700' 
                                : 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-600'
                            }`}
                            title="Copiar link de afiliado"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
                            <span className="text-[11px] font-medium hidden md:inline">
                              {isCopied ? 'Copiado!' : 'Copiar'}
                            </span>
                          </button>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => handleToggleStatus(aff)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            aff.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-zinc-100 text-zinc-500 border border-zinc-200 hover:bg-zinc-200'
                          }`}
                          title="Clique para alternar status"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${aff.status === 'active' ? 'bg-emerald-500' : 'bg-zinc-400'}`}></span>
                          {aff.status === 'active' ? 'Ativo' : 'Pausado'}
                        </button>
                      </td>

                      {/* Leads Count */}
                      <td className="py-4 px-6 text-center">
                        <span className="inline-block bg-amber-50 text-amber-800 border border-amber-200/60 font-bold px-2.5 py-0.5 rounded-full text-xs">
                          {leads} {leads === 1 ? 'lead' : 'leads'}
                        </span>
                      </td>

                      {/* Clicks */}
                      <td className="py-4 px-6 text-center text-xs text-zinc-600 font-mono">
                        {clicks}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"
                            title="Testar link no navegador"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>

                          <button
                            onClick={() => {
                              setAffiliateToEdit(aff);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Editar afiliado"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(aff)}
                            className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Excluir afiliado"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50/50 flex items-center justify-between text-xs text-zinc-500">
          <span>Total cadastrados: <strong>{affiliates.length}</strong></span>
          <span>Domínio base: <strong className="font-mono text-zinc-700">{window.location.origin}</strong></span>
        </div>
      </div>

      {/* Modal Form */}
      <AffiliateModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        affiliateToEdit={affiliateToEdit}
        onSuccess={fetchAffiliates}
      />
    </div>
  );
}
