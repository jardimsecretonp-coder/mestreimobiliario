import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Type,
  ShoppingBag,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  ExternalLink,
  Sparkles,
  MessageCircle,
  ShieldCheck,
  Tag,
  LayoutGrid
} from 'lucide-react';
import {
  StoreTexts,
  DEFAULT_STORE_TEXTS,
  getStoredStoreTexts,
  saveStoreTexts,
  subscribeStoreTexts
} from '../../lib/storeTexts';

export default function TextsAdmin() {
  const [texts, setTexts] = useState<StoreTexts>(getStoredStoreTexts);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'titles' | 'cards' | 'benefits' | 'contact' | 'footer'>('titles');

  useEffect(() => {
    const unsub = subscribeStoreTexts((data) => {
      setTexts(data);
    });
    return () => unsub();
  }, []);

  const handleChange = (field: keyof StoreTexts, value: any) => {
    setTexts(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setFeedback(null);
      await saveStoreTexts(texts);
      setFeedback({
        type: 'success',
        text: 'Textos da loja atualizados com sucesso no Firestore!'
      });
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      console.error(err);
      setFeedback({
        type: 'error',
        text: 'Erro ao salvar textos: ' + (err.message || 'Erro desconhecido')
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRestore = () => {
    if (window.confirm('Tem certeza de que deseja restaurar os textos padrão da loja?')) {
      setTexts(DEFAULT_STORE_TEXTS);
      setFeedback({
        type: 'success',
        text: 'Padrões restaurados. Clique em Salvar para persistir no banco.'
      });
    }
  };

  return (
    <div className="space-y-8 font-sans pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-zinc-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-1">
            <Link to="/admin/produtos" className="hover:underline flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Loja</span>
            </Link>
            <span>/</span>
            <span className="text-zinc-500">Textos & Copywriting</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
            <span>Editor de Textos da Loja</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-semibold border border-emerald-200">
              Copywriting
            </span>
          </h1>
          <p className="text-zinc-500 text-xs sm:text-sm mt-1">
            Personalize todos os textos, títulos de seções, selos de garantia e dados de contato da loja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/loja?preview=admin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-xs font-semibold transition-colors"
          >
            <Eye className="w-4 h-4 text-emerald-700" />
            <span>Ver Loja</span>
            <ExternalLink className="w-3 h-3 text-zinc-400" />
          </a>
          <button
            type="button"
            onClick={handleRestore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Restaurar Padrões</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#2d5032] hover:bg-[#234226] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Salvando...' : 'Salvar Alterações'}</span>
          </button>
        </div>
      </div>

      {/* Feedback alert */}
      {feedback && (
        <div className={`p-4 rounded-xl text-xs sm:text-sm flex items-center gap-3 border transition-all ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
            : 'bg-red-50 text-red-900 border-red-200'
        }`}>
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="font-medium">{feedback.text}</span>
        </div>
      )}

      {/* Navigation tabs */}
      <div className="flex border-b border-zinc-200 bg-white rounded-t-2xl px-6 pt-3 gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('titles')}
          className={`pb-3 px-4 text-xs sm:text-sm font-semibold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'titles'
              ? 'border-[#2d5032] text-[#2d5032]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Type className="w-4 h-4" />
          <span>1. Títulos das Seções</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('cards')}
          className={`pb-3 px-4 text-xs sm:text-sm font-semibold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'cards'
              ? 'border-[#2d5032] text-[#2d5032]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>2. Textos dos Cards</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('benefits')}
          className={`pb-3 px-4 text-xs sm:text-sm font-semibold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'benefits'
              ? 'border-[#2d5032] text-[#2d5032]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>3. Benefícios & Selos</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('contact')}
          className={`pb-3 px-4 text-xs sm:text-sm font-semibold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'contact'
              ? 'border-[#2d5032] text-[#2d5032]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>4. WhatsApp & Contato</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('footer')}
          className={`pb-3 px-4 text-xs sm:text-sm font-semibold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'footer'
              ? 'border-[#2d5032] text-[#2d5032]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>5. Rodapé & Segurança</span>
        </button>
      </div>

      {/* Tab 1: Titles */}
      {activeTab === 'titles' && (
        <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 space-y-6">
          <h3 className="text-base font-bold text-zinc-900">
            Títulos Principais da Vitrine
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Selo Acima dos Cards
              </label>
              <input
                type="text"
                value={texts.audienceBadge}
                onChange={(e) => handleChange('audienceBadge', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2d5032]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Título da Seção de Públicos
              </label>
              <input
                type="text"
                value={texts.audienceTitle}
                onChange={(e) => handleChange('audienceTitle', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#2d5032]/20"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Subtítulo da Seção de Públicos
              </label>
              <input
                type="text"
                value={texts.audienceSubtitle}
                onChange={(e) => handleChange('audienceSubtitle', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2d5032]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Título Catálogo: Todos os Produtos
              </label>
              <input
                type="text"
                value={texts.catalogTitleAll}
                onChange={(e) => handleChange('catalogTitleAll', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2d5032]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Título Catálogo: Meliponicultura
              </label>
              <input
                type="text"
                value={texts.catalogTitleBees}
                onChange={(e) => handleChange('catalogTitleBees', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2d5032]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Título Catálogo: Produtos das Abelhas (Méis)
              </label>
              <input
                type="text"
                value={texts.catalogTitleHoney}
                onChange={(e) => handleChange('catalogTitleHoney', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2d5032]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Título Catálogo: Kits e Ofertas
              </label>
              <input
                type="text"
                value={texts.catalogTitleOffers}
                onChange={(e) => handleChange('catalogTitleOffers', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2d5032]/20"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Cards Texts */}
      {activeTab === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 space-y-4">
            <h4 className="font-bold text-zinc-900 text-sm border-b pb-2 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              Card 1 — Meliponicultura
            </h4>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Tag / Selo</label>
              <input
                type="text"
                value={texts.cardMeliTag}
                onChange={(e) => handleChange('cardMeliTag', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Título</label>
              <input
                type="text"
                value={texts.cardMeliTitle}
                onChange={(e) => handleChange('cardMeliTitle', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Descrição</label>
              <textarea
                rows={3}
                value={texts.cardMeliDesc}
                onChange={(e) => handleChange('cardMeliDesc', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Texto do Botão</label>
              <input
                type="text"
                value={texts.cardMeliButton}
                onChange={(e) => handleChange('cardMeliButton', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 space-y-4">
            <h4 className="font-bold text-zinc-900 text-sm border-b pb-2 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Card 2 — Produtos das Abelhas
            </h4>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Tag / Selo</label>
              <input
                type="text"
                value={texts.cardHoneyTag}
                onChange={(e) => handleChange('cardHoneyTag', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Título</label>
              <input
                type="text"
                value={texts.cardHoneyTitle}
                onChange={(e) => handleChange('cardHoneyTitle', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Descrição</label>
              <textarea
                rows={3}
                value={texts.cardHoneyDesc}
                onChange={(e) => handleChange('cardHoneyDesc', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Texto do Botão</label>
              <input
                type="text"
                value={texts.cardHoneyButton}
                onChange={(e) => handleChange('cardHoneyButton', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Benefits */}
      {activeTab === 'benefits' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white rounded-3xl border border-zinc-200 shadow-xs p-6">
          <div className="space-y-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
            <span className="text-xs font-bold text-emerald-800">Selo 1</span>
            <input
              type="text"
              value={texts.benefit1Title}
              onChange={(e) => handleChange('benefit1Title', e.target.value)}
              placeholder="Título"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold"
            />
            <input
              type="text"
              value={texts.benefit1Desc}
              onChange={(e) => handleChange('benefit1Desc', e.target.value)}
              placeholder="Descrição"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
            <span className="text-xs font-bold text-emerald-800">Selo 2</span>
            <input
              type="text"
              value={texts.benefit2Title}
              onChange={(e) => handleChange('benefit2Title', e.target.value)}
              placeholder="Título"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold"
            />
            <input
              type="text"
              value={texts.benefit2Desc}
              onChange={(e) => handleChange('benefit2Desc', e.target.value)}
              placeholder="Descrição"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
            <span className="text-xs font-bold text-emerald-800">Selo 3</span>
            <input
              type="text"
              value={texts.benefit3Title}
              onChange={(e) => handleChange('benefit3Title', e.target.value)}
              placeholder="Título"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold"
            />
            <input
              type="text"
              value={texts.benefit3Desc}
              onChange={(e) => handleChange('benefit3Desc', e.target.value)}
              placeholder="Descrição"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
            <span className="text-xs font-bold text-emerald-800">Selo 4</span>
            <input
              type="text"
              value={texts.benefit4Title}
              onChange={(e) => handleChange('benefit4Title', e.target.value)}
              placeholder="Título"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold"
            />
            <input
              type="text"
              value={texts.benefit4Desc}
              onChange={(e) => handleChange('benefit4Desc', e.target.value)}
              placeholder="Descrição"
              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>
        </div>
      )}

      {/* Tab 4: Contact */}
      {activeTab === 'contact' && (
        <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 space-y-5">
          <h3 className="text-base font-bold text-zinc-900">Configurações de Suporte e WhatsApp</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                WhatsApp (apenas dígitos com DDI e DDD)
              </label>
              <input
                type="text"
                value={texts.whatsappNumber}
                onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                placeholder="5511999999999"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                WhatsApp Formatado (Exibição Visual)
              </label>
              <input
                type="text"
                value={texts.whatsappDisplay}
                onChange={(e) => handleChange('whatsappDisplay', e.target.value)}
                placeholder="(11) 99999-9999"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                E-mail de Suporte
              </label>
              <input
                type="email"
                value={texts.supportEmail}
                onChange={(e) => handleChange('supportEmail', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Horário de Atendimento
              </label>
              <input
                type="text"
                value={texts.businessHours}
                onChange={(e) => handleChange('businessHours', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Mensagem Padrão ao Clicar no WhatsApp
              </label>
              <input
                type="text"
                value={texts.whatsappDefaultMsg}
                onChange={(e) => handleChange('whatsappDefaultMsg', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Footer */}
      {activeTab === 'footer' && (
        <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 space-y-5">
          <h3 className="text-base font-bold text-zinc-900">Textos do Rodapé e Segurança</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Bio / Descrição da Loja no Rodapé
              </label>
              <textarea
                rows={3}
                value={texts.footerBio}
                onChange={(e) => handleChange('footerBio', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs resize-none"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Texto de Segurança
                </label>
                <input
                  type="text"
                  value={texts.footerSecurityText}
                  onChange={(e) => handleChange('footerSecurityText', e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Texto de Informação de Pagamento
                </label>
                <input
                  type="text"
                  value={texts.footerPaymentInfo}
                  onChange={(e) => handleChange('footerPaymentInfo', e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Texto de Direitos Autorais (Copyright)
              </label>
              <input
                type="text"
                value={texts.copyrightText}
                onChange={(e) => handleChange('copyrightText', e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* Floating Save button */}
      <div className="fixed bottom-6 right-6 z-40 bg-zinc-900/95 backdrop-blur-md text-white px-5 py-3 rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-4">
        <div className="text-xs hidden sm:block">
          <span className="text-zinc-400">Modo de Edição: </span>
          <strong className="text-emerald-400">Textos da Loja</strong>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Gravando...' : 'Salvar Textos'}</span>
        </button>
      </div>
    </div>
  );
}
