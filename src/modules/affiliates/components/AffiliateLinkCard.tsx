import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Link2, Share2 } from 'lucide-react';
import { buildAffiliateLink } from '../affiliateTracker';

interface AffiliateLinkCardProps {
  code: string;
  name?: string;
}

export function AffiliateLinkCard({ code, name }: AffiliateLinkCardProps) {
  const [copied, setCopied] = useState(false);
  const link = buildAffiliateLink(code);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      // Fallback
      const input = document.createElement('input');
      input.value = link;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Mestre Alto Padrão — Formação para Corretores de Imóveis',
        text: `Conheça o método completo do Mestre Alto Padrão para dominar vendas imobiliárias de alto padrão!`,
        url: link,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-10 -mt-10" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Seu Link Pessoal de Afiliado</h3>
            <p className="text-xs text-zinc-400">Divulgue este link. Todas as indicações serão atribuídas a você.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              onClick={handleShare}
              className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl transition-colors border border-zinc-700/60"
              title="Compartilhar link"
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl transition-colors border border-zinc-700/60"
            title="Abrir página com seu código"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Link Bar and Copy Button */}
      <div className="relative z-10 flex flex-col sm:flex-row items-stretch gap-2.5">
        <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 font-mono select-all overflow-x-auto whitespace-nowrap shadow-inner flex items-center">
          <span className="text-zinc-500 select-none mr-1">🔗</span>
          <span className="text-amber-400 font-semibold">{link}</span>
        </div>

        <button
          onClick={handleCopy}
          className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 shrink-0 shadow-lg ${
            copied
              ? 'bg-green-600 text-white shadow-green-900/30'
              : 'bg-amber-500 hover:bg-amber-600 text-zinc-950 shadow-amber-900/20 active:scale-95'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Link Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copiar Link</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
        <span>Código ativo: <strong className="text-zinc-300 font-mono">{code}</strong> (rastreamento de 60 dias por cookies)</span>
      </div>
    </div>
  );
}
