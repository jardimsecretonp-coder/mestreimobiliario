import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Hexagon, LogOut, RefreshCw, AlertCircle, ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAffiliateAuth } from '../hooks/useAffiliateAuth';
import { AffiliateLinkCard } from '../components/AffiliateLinkCard';
import { AffiliateStatsCards } from '../components/AffiliateStatsCards';
import { AffiliateLeadsTable } from '../components/AffiliateLeadsTable';
import { getAffiliateLeads, getAffiliateStats } from '../affiliateService';
import { AffiliateLead, AffiliateStats } from '../types';
import { logout } from '../../../lib/firebase';

export default function AffiliateDashboard() {
  const navigate = useNavigate();
  const { user, affiliate, isAdmin, isLoading, error } = useAffiliateAuth();

  const [leads, setLeads] = useState<AffiliateLead[]>([]);
  const [stats, setStats] = useState<AffiliateStats>({
    totalLeads: 0,
    totalClicks: 0,
    lastLeadDate: null,
    conversionRate: '0%'
  });
  const [dataLoading, setDataLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (affId: string) => {
    try {
      setDataLoading(true);
      const [leadsList, statsData] = await Promise.all([
        getAffiliateLeads(affId),
        getAffiliateStats(affId)
      ]);
      setLeads(leadsList);
      setStats(statsData);
    } catch (err) {
      console.error('[AffiliateDashboard] Error loading data:', err);
    } finally {
      setDataLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (affiliate?.id) {
      loadData(affiliate.id);
    }
  }, [affiliate?.id]);

  const handleRefresh = () => {
    if (affiliate?.id) {
      setRefreshing(true);
      loadData(affiliate.id);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/afiliado/login');
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-zinc-300 font-sans">
        <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-amber-500 border-t-transparent mb-4"></div>
        <p className="text-sm font-medium">Verificando credenciais de afiliado...</p>
      </div>
    );
  }

  // Not logged in -> redirect to login
  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-zinc-300 font-sans">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <Hexagon className="w-12 h-12 text-amber-500 mx-auto mb-4" fill="currentColor" />
          <h2 className="text-xl font-bold text-white mb-2">Painel de Afiliados</h2>
          <p className="text-sm text-zinc-400 mb-6">
            Você precisa estar conectado para acessar o seu painel de indicações.
          </p>
          <Link
            to="/afiliado/login"
            className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold py-3 px-4 rounded-xl inline-block transition-colors"
          >
            Fazer Login com Google
          </Link>
        </div>
      </div>
    );
  }

  // User logged in, but not an active affiliate (and not an admin acting on behalf)
  if (!affiliate && !isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-zinc-300 font-sans">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Acesso Não Autorizado</h2>
          <p className="text-sm text-zinc-400 mb-4 leading-relaxed">
            A conta Google conectada (<strong>{user.email}</strong>) ainda não está cadastrada como afiliado ativo do Mestre Alto Padrão.
          </p>
          <p className="text-xs text-zinc-500 mb-6">
            Se você solicitou a afiliação, entre em contato com a nossa equipe para solicitar a aprovação do seu link.
          </p>
          <div className="flex flex-col gap-2">
            <button
              onClick={handleLogout}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-2.5 px-4 rounded-xl transition-colors text-sm"
            >
              Entrar com outra conta Google
            </button>
            <Link
              to="/"
              className="text-xs text-amber-500 hover:underline pt-2"
            >
              Voltar para o site principal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const effectiveAffiliate = affiliate || (isAdmin ? {
    id: 'admin_preview',
    code: 'admin',
    name: user.displayName || 'Administrador',
    email: user.email || '',
    status: 'active' as const,
    createdAt: new Date().toISOString()
  } : null);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-16">
      {/* Top Navbar */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 hover:opacity-85 transition-opacity">
              <Hexagon className="w-7 h-7 text-amber-500" fill="currentColor" />
              <span className="font-bold text-white tracking-wide text-sm sm:text-base hidden sm:inline">
                MESTRE ALTO PADRÃO
              </span>
            </Link>
            <span className="text-zinc-600 hidden sm:inline">/</span>
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
              Painel do Afiliado
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors text-xs flex items-center gap-1.5"
              title="Atualizar dados"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-amber-500' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            {isAdmin && (
              <Link
                to="/admin/afiliados"
                className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-700 transition-colors"
              >
                Gerenciar Afiliados (Admin)
              </Link>
            )}

            <div className="h-6 w-px bg-zinc-800 hidden sm:block" />

            {/* User Profile Tag */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xs font-bold text-amber-400">
                {(effectiveAffiliate?.name || user.displayName || 'A').charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-medium text-zinc-300 hidden md:inline max-w-[130px] truncate">
                {effectiveAffiliate?.name || user.displayName}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-900 rounded-lg transition-colors"
              title="Sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Olá, {effectiveAffiliate?.name?.split(' ')[0] || 'Afiliado'}! 👋
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              Acompanhe em tempo real o desempenho do seu link e as pessoas que se cadastraram por você.
            </p>
          </div>
          <div className="text-xs text-zinc-500 self-start sm:self-auto bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg">
            Conta: <span className="text-zinc-300 font-medium">{user.email}</span>
          </div>
        </div>

        {/* Affiliate Link Card */}
        {effectiveAffiliate && (
          <AffiliateLinkCard 
            code={effectiveAffiliate.code} 
            name={effectiveAffiliate.name} 
          />
        )}

        {/* Stats Cards */}
        <section>
          <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">
            Desempenho Geral
          </h2>
          <AffiliateStatsCards stats={stats} loading={dataLoading} />
        </section>

        {/* Leads Table */}
        <section>
          <AffiliateLeadsTable leads={leads} loading={dataLoading} />
        </section>

        {/* Help / Tips */}
        <section className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-6 text-sm text-zinc-400">
          <h3 className="font-bold text-zinc-200 mb-2 flex items-center gap-2">
            💡 Dicas para maximizar suas indicações
          </h3>
          <ul className="list-disc list-inside space-y-1 text-xs text-zinc-400">
            <li>Coloque seu link na bio do Instagram ou canal do YouTube.</li>
            <li>Compartilhe em grupos de WhatsApp sobre abelhas nativas e meliponicultura.</li>
            <li>Quando as matrículas oficiais abrirem, seus contatos pré-cadastrados serão notificados prioritariamente.</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
