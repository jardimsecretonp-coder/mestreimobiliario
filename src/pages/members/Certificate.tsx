import React from 'react';
import { Download, Award, Hexagon } from 'lucide-react';
import { mockUser } from '../../data/mock';

export default function Certificate() {
  const isCompleted = false; // Mock state

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto animate-in fade-in duration-700 h-full flex flex-col">
      <header className="mb-10">
        <h1 className="text-3xl font-serif font-bold mb-2">Meu Certificado</h1>
        <p className="text-zinc-400">Sua comprovação oficial como Mestre Abelheiro.</p>
      </header>

      {isCompleted ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-8 py-10">
          <div className="relative w-full max-w-4xl aspect-[1.414/1] bg-white text-black p-12 rounded-lg shadow-2xl overflow-hidden flex flex-col items-center text-center">
            {/* Certificate Visual (Mock) */}
            <div className="absolute top-0 left-0 w-full h-4 bg-amber-500"></div>
            <div className="absolute bottom-0 left-0 w-full h-4 bg-amber-500"></div>
            <div className="absolute inset-0 border-8 border-white border-opacity-50 pointer-events-none"></div>
            <div className="absolute inset-4 border border-amber-200 pointer-events-none"></div>
            
            <Hexagon className="w-16 h-16 text-amber-500 mb-6 mt-8" fill="currentColor" />
            <h2 className="text-sm font-bold text-zinc-500 tracking-[0.2em] uppercase mb-4">Certificado de Conclusão</h2>
            <h3 className="text-4xl font-serif font-bold text-zinc-900 mb-8">MESTRE ABELHEIRO</h3>
            
            <p className="text-zinc-600 mb-4">Certificamos que</p>
            <h4 className="text-5xl font-serif font-bold text-amber-600 mb-8 border-b-2 border-amber-100 pb-2 px-12">{mockUser.name}</h4>
            
            <p className="text-zinc-600 max-w-2xl leading-relaxed mb-12">
              concluiu com êxito o programa completo de formação em Meliponicultura da Escola Mestre Abelheiro, cumprindo a carga horária de <strong>40 horas</strong>.
            </p>
            
            <div className="w-full flex justify-between items-end mt-auto px-12">
              <div className="text-left">
                <div className="w-40 h-px bg-zinc-400 mb-2"></div>
                <p className="text-xs font-bold text-zinc-800">DIRETOR TÉCNICO</p>
              </div>
              
              <div className="text-center">
                <div className="w-24 h-24 bg-zinc-100 rounded-lg border border-zinc-300 flex items-center justify-center text-[8px] text-zinc-400">QR CODE VALID</div>
                <p className="text-[10px] text-zinc-500 mt-2">ID: MA-{new Date().getFullYear()}-0042</p>
              </div>
              
              <div className="text-right">
                <p className="text-sm font-bold text-zinc-800">{new Date().toLocaleDateString('pt-BR')}</p>
                <p className="text-xs text-zinc-500">Data de Emissão</p>
              </div>
            </div>
          </div>

          <button className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-transform hover:scale-105 shadow-xl shadow-amber-500/20">
            <Download className="w-5 h-5" />
            BAIXAR CERTIFICADO (PDF)
          </button>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md bg-zinc-900/50 p-10 rounded-3xl border border-zinc-800">
            <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Award className="w-8 h-8 text-zinc-600" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Continue Estudando</h3>
            <p className="text-zinc-400 mb-8 leading-relaxed">
              O certificado é liberado automaticamente após a conclusão de 100% das aulas obrigatórias do curso Mestre Abelheiro.
            </p>
            <div className="w-full bg-zinc-950 rounded-full h-2 mb-2 border border-zinc-800">
               <div className="bg-amber-500 h-1.5 rounded-full w-[48%] mt-[1px] ml-[1px]"></div>
            </div>
            <span className="text-sm font-medium text-amber-500">48% concluído</span>
          </div>
        </div>
      )}
    </div>
  );
}
