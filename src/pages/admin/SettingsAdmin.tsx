import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Search, 
  CheckCircle2, 
  Copy, 
  Save, 
  Loader2, 
  Monitor, 
  Smartphone, 
  Share2
} from 'lucide-react';
import { 
  fetchSeoConfig, 
  saveSeoConfig, 
  SeoConfig, 
  DEFAULT_SEO_CONFIG 
} from '../../lib/seoStore';

export default function SettingsAdmin() {
  const [seoConfig, setSeoConfigState] = useState<SeoConfig>(DEFAULT_SEO_CONFIG);
  const [savingSeo, setSavingSeo] = useState(false);
  const [saveSeoSuccess, setSaveSeoSuccess] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedSitemap, setCopiedSitemap] = useState(false);
  const [copiedRobots, setCopiedRobots] = useState(false);

  useEffect(() => {
    fetchSeoConfig().then((cfg: SeoConfig) => {
      setSeoConfigState(cfg);
    });
  }, []);

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSeo(true);
    setSaveSeoSuccess(false);
    try {
      await saveSeoConfig(seoConfig);
      setSaveSeoSuccess(true);
      setTimeout(() => setSaveSeoSuccess(false), 3500);
    } catch (err) {
      console.error('Erro ao salvar SEO:', err);
    } finally {
      setSavingSeo(false);
    }
  };

  const copySitemapUrl = () => {
    const url = `${window.location.origin}/sitemap.xml`;
    navigator.clipboard.writeText(url);
    setCopiedSitemap(true);
    setTimeout(() => setCopiedSitemap(false), 2500);
  };

  const copyRobotsUrl = () => {
    const url = `${window.location.origin}/robots.txt`;
    navigator.clipboard.writeText(url);
    setCopiedRobots(true);
    setTimeout(() => setCopiedRobots(false), 2500);
  };

  const highVolumeKeywords = [
    { keyword: 'corretor de alta performance', volume: 'Alta busca', status: 'Otimizado' },
    { keyword: 'curso para corretores de imoveis', volume: 'Alta busca', status: 'Otimizado' },
    { keyword: 'como vender imoveis de alto padrao', volume: 'Alta busca', status: 'Otimizado' },
    { keyword: 'tecnicas de fechamento imobiliario', volume: 'Média busca', status: 'Otimizado' },
    { keyword: 'prospeccao ativa para corretores', volume: 'Média busca', status: 'Otimizado' },
  ];

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto font-sans space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900">Configurações & SEO</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Gerencie o SEO de alta performance e metadados para o Mestre Alto Padrão.
          </p>
        </div>
      </div>

      {/* Main SEO Form */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900">Otimização para Motores de Busca (SEO & OpenGraph)</h2>
              <p className="text-xs text-zinc-500">Configure como o Mestre Alto Padrão aparece no Google, WhatsApp e redes sociais.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-zinc-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                previewDevice === 'desktop' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                previewDevice === 'mobile' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveSeo} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                  Título da Página (Meta Title)
                </label>
                <input
                  type="text"
                  required
                  value={seoConfig.title}
                  onChange={(e) => setSeoConfigState({ ...seoConfig, title: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[11px] text-zinc-500 mt-1">Ideal: entre 50 e 60 caracteres.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                  Descrição da Página (Meta Description)
                </label>
                <textarea
                  rows={3}
                  required
                  value={seoConfig.description}
                  onChange={(e) => setSeoConfigState({ ...seoConfig, description: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[11px] text-zinc-500 mt-1">Ideal: entre 130 e 160 caracteres.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                  Palavras-Chave (Keywords)
                </label>
                <input
                  type="text"
                  value={seoConfig.keywords}
                  onChange={(e) => setSeoConfigState({ ...seoConfig, keywords: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1">
                  URL da Imagem de Compartilhamento (OG Image)
                </label>
                <input
                  type="text"
                  value={seoConfig.ogImage}
                  onChange={(e) => setSeoConfigState({ ...seoConfig, ogImage: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Google SERP Preview Card */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-blue-600" />
                    <span>Pré-visualização no Google ({previewDevice})</span>
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">SEO Vivo</span>
                </div>

                <div className={`bg-white border border-zinc-200 rounded-xl p-4 shadow-sm mx-auto ${previewDevice === 'mobile' ? 'max-w-xs' : 'w-full'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[10px]">M</div>
                    <div className="text-[11px] text-zinc-700 leading-tight">
                      <p className="font-medium">Mestre Alto Padrão</p>
                      <p className="text-zinc-400">https://www.mestrealtopadrao.com.br</p>
                    </div>
                  </div>
                  <h3 className="text-blue-700 font-medium text-sm sm:text-base hover:underline cursor-pointer line-clamp-1 mb-1">
                    {seoConfig.title || 'Mestre Alto Padrão'}
                  </h3>
                  <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                    {seoConfig.description || 'Treinamento definitivo para corretores de alta performance.'}
                  </p>
                </div>
              </div>

              {/* Sitemap & Robots Links */}
              <div className="mt-6 pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={copySitemapUrl}
                  className="bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-700 font-semibold py-2.5 px-3 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer shadow-sm"
                >
                  <span className="truncate">Sitemap.xml</span>
                  {copiedSitemap ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <Copy className="w-4 h-4 text-zinc-400 shrink-0" />}
                </button>
                <button
                  type="button"
                  onClick={copyRobotsUrl}
                  className="bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-700 font-semibold py-2.5 px-3 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer shadow-sm"
                >
                  <span className="truncate">Robots.txt</span>
                  {copiedRobots ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <Copy className="w-4 h-4 text-zinc-400 shrink-0" />}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
            {saveSeoSuccess && (
              <div className="flex items-center gap-2 text-emerald-600 text-xs font-medium animate-in fade-in">
                <CheckCircle2 className="w-4 h-4" />
                <span>Configurações de SEO salvas com sucesso!</span>
              </div>
            )}
            <div className="ml-auto">
              <button
                type="submit"
                disabled={savingSeo}
                className="bg-blue-600 hover:bg-blue-500 active:scale-98 text-white font-bold py-3 px-6 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-blue-600/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {savingSeo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{savingSeo ? 'Salvando...' : 'Salvar Alterações de SEO'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Keywords Performance Card */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h3 className="font-bold text-zinc-900 text-base mb-4 flex items-center gap-2">
          <Share2 className="w-5 h-5 text-blue-600" />
          <span>Palavras-Chave de Alta Conversão Monitoradas</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {highVolumeKeywords.map((item, idx) => (
            <div key={idx} className="p-3.5 bg-zinc-50 border border-zinc-200/80 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-zinc-900">{item.keyword}</p>
                <p className="text-[10px] text-zinc-500">{item.volume}</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
