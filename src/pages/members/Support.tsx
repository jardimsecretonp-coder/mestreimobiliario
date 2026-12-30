import React from 'react';
import { HelpCircle, MessageCircle, ChevronDown } from 'lucide-react';

export default function Support() {
  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Atendimento ao Aluno
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-900 mt-1">
            Precisa de ajuda?
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Nossa equipe de suporte acompanha você em dúvidas técnicas, acesso ou conteúdo do programa.
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 p-7 rounded-xl flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center mb-5 text-[#0F2942]">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-serif font-semibold text-slate-900 mb-2">
                Dúvidas sobre o conteúdo
              </h3>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Ficou com alguma dúvida sobre prospecção, roteiros ou estratégias ensinadas nas aulas? Envie sua pergunta para nossa equipe.
              </p>
            </div>
            <a
              href="mailto:suporte@mestreimobiliario.com.br?subject=Duvida%20sobre%20o%20conteudo"
              className="w-full text-center bg-white text-slate-900 border border-slate-300 hover:bg-slate-50 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              Enviar dúvida por e-mail
            </a>
          </div>

          <div className="bg-white border border-slate-200 p-7 rounded-xl flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-center mb-5 text-emerald-700">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-serif font-semibold text-slate-900 mb-2">
                Suporte direto
              </h3>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Atendimento para questões de acesso, matrícula, pagamento ou emissão do seu certificado.
              </p>
            </div>
            <a
              href="mailto:suporte@mestreimobiliario.com.br?subject=Suporte%20Mestre%20Imobiliario"
              className="w-full bg-[#0F2942] hover:bg-[#173B5E] text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Falar com o suporte</span>
            </a>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-7">
          <h2 className="text-lg font-serif font-semibold text-slate-900 mb-5">
            Perguntas frequentes
          </h2>
          <div className="divide-y divide-slate-100">
            {[
              {
                q: 'Por quanto tempo tenho acesso ao programa?',
                a: 'Você tem acesso completo a todas as aulas gravadas, materiais complementares e atualizações do currículo enquanto sua matrícula estiver ativa.',
              },
              {
                q: 'Posso assistir pelo celular e pelo computador?',
                a: 'Sim. A plataforma funciona em qualquer navegador atualizado no computador, tablet ou celular, sincronizando seu progresso automaticamente.',
              },
            ].map((item, i) => (
              <details key={i} className="group py-4 first:pt-0 last:pb-0">
                <summary className="flex justify-between items-center text-sm font-medium cursor-pointer list-none text-slate-900 hover:text-[#0F2942] transition-colors">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
