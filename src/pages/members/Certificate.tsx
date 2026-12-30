import React, { useState, useEffect } from 'react';
import { Download, Award } from 'lucide-react';
import { getStoredLessons } from '../../services/courseStore';
import { auth } from '../../lib/firebase';
import { getStoredStudentSession } from '../../lib/authSession';

export default function Certificate() {
  const [completedCount, setCompletedCount] = useState(0);
  const totalLessons = getStoredLessons().length;
  const currentUser = auth.currentUser || getStoredStudentSession();
  const studentName = currentUser?.displayName || currentUser?.name || 'Aluno Mestre Imobiliário';

  useEffect(() => {
    try {
      const saved = localStorage.getItem('completedLessons');
      if (saved) setCompletedCount(JSON.parse(saved).length);
    } catch {
      // ignore
    }
  }, []);

  const percentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const isCompleted = percentage === 100 && totalLessons > 0;

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Certificação
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-900 mt-1">
            Meu certificado
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Comprovação oficial de conclusão do programa Mestre Imobiliário.
          </p>
        </header>

        {isCompleted ? (
          <div className="flex flex-col items-center space-y-6">
            <div className="relative w-full max-w-4xl aspect-[1.414/1] bg-white text-slate-900 p-10 sm:p-14 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
              <div className="absolute inset-4 border border-slate-200 pointer-events-none rounded-lg" />

              <p className="text-xs font-semibold text-slate-500 tracking-[0.2em] uppercase mt-6 mb-3">
                Certificado de Conclusão
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#0F2942] mb-8">
                Mestre Imobiliário
              </h2>

              <p className="text-sm text-slate-600 mb-3">Certificamos que</p>
              <h3 className="text-3xl sm:text-4xl font-serif font-semibold text-slate-900 mb-8 border-b border-slate-200 pb-3 px-10">
                {studentName}
              </h3>

              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed mb-10">
                concluiu com êxito o programa completo de formação comercial e negociação imobiliária{' '}
                <strong className="text-slate-900">Mestre Imobiliário</strong>, ministrado por William Balduino.
              </p>

              <div className="w-full flex justify-between items-end mt-auto px-6">
                <div className="text-left">
                  <div className="w-40 h-px bg-slate-300 mb-2" />
                  <p className="text-xs font-semibold text-slate-800">William Balduino</p>
                  <p className="text-[11px] text-slate-500">Mentor e Instrutor</p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-800 font-mono tabular-nums">
                    {new Date().toLocaleDateString('pt-BR')}
                  </p>
                  <p className="text-[11px] text-slate-500">Data de emissão</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold py-3 px-7 rounded-lg inline-flex items-center gap-2 text-sm transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Imprimir / Salvar PDF</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center py-6">
            <div className="text-center max-w-md bg-white p-8 sm:p-10 rounded-xl border border-slate-200 w-full">
              <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mx-auto mb-5 text-[#0F2942]">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-semibold text-slate-900 mb-2">
                Continue sua jornada
              </h3>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                O certificado é liberado automaticamente assim que você concluir 100% das aulas do programa Mestre Imobiliário.
              </p>
              <div className="w-full bg-slate-100 rounded-full h-2 mb-2 overflow-hidden">
                <div
                  className="bg-[#0F2942] h-full rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-slate-700">
                {percentage}% concluído ({completedCount} de {totalLessons} aulas)
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
