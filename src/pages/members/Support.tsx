import React from 'react';
import { HelpCircle, Mail, MessageCircle, AlertTriangle } from 'lucide-react';

export default function Support() {
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="mb-10">
        <h1 className="text-3xl font-serif font-bold mb-2">Precisa de Ajuda?</h1>
        <p className="text-zinc-400">Estamos aqui para garantir que sua experiência seja perfeita.</p>
      </header>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl hover:border-amber-500/30 transition-colors">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6">
            <HelpCircle className="w-6 h-6 text-amber-500" />
          </div>
          <h3 className="text-xl font-bold mb-3">Dúvidas sobre o conteúdo</h3>
          <p className="text-zinc-400 mb-6 leading-relaxed">
            Ficou com alguma dúvida sobre o manejo ensinado nas aulas? Nossa equipe técnica está pronta para ajudar.
          </p>
          <button className="w-full bg-zinc-950 text-white border border-zinc-800 hover:bg-zinc-800 py-3 rounded-xl font-bold transition-colors">
            Enviar Dúvida
          </button>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl hover:border-green-500/30 transition-colors">
          <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center mb-6">
            <MessageCircle className="w-6 h-6 text-green-500" />
          </div>
          <h3 className="text-xl font-bold mb-3">Falar com o Suporte (WhatsApp)</h3>
          <p className="text-zinc-400 mb-6 leading-relaxed">
            Problemas de acesso, pagamento, certificados ou dificuldades técnicas na plataforma.
          </p>
          <button className="w-full bg-[#25D366] hover:bg-[#20b957] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-500/20">
            <MessageCircle className="w-5 h-5" />
            Chamar no WhatsApp
          </button>
        </div>
      </div>

      <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-8">
         <h2 className="text-xl font-bold mb-6">Perguntas Frequentes (Alunos)</h2>
         <div className="space-y-4">
           {[
             'Por quanto tempo tenho acesso ao curso?',
             'Posso acessar pelo celular e computador ao mesmo tempo?'
           ].map((q, i) => (
             <details key={i} className="group border-b border-zinc-800 pb-4 last:border-0 last:pb-0">
               <summary className="flex justify-between items-center font-medium cursor-pointer list-none text-zinc-300 hover:text-amber-500 transition-colors">
                 {q}
                 <span className="transition group-open:rotate-180">
                   <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                 </span>
               </summary>
               <p className="text-zinc-500 mt-3 leading-relaxed">
                 Esta é uma resposta demonstrativa. As respostas reais poderão ser editadas através do painel administrativo.
               </p>
             </details>
           ))}
         </div>
      </div>
    </div>
  );
}
