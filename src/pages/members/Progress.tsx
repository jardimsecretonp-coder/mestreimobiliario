import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, BookOpen, ArrowRight } from 'lucide-react';
import { Lesson, getStoredLessons, subscribeCourseStore } from '../../services/courseStore';

export const MemberProgress: React.FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>(getStoredLessons);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);

  useEffect(() => {
    const unsub = subscribeCourseStore(() => {
      setLessons(getStoredLessons());
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('completedLessons');
      if (saved) setCompletedLessonIds(JSON.parse(saved));
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const total = lessons.length;
  const completed = completedLessonIds.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isComplete = percentage === 100 && total > 0;

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8 pb-20">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-[0.16em]">
            Acompanhamento
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-900 mt-1">
            Meu progresso no programa
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Acompanhe sua evolução nas aulas e o andamento para emissão do certificado.
          </p>
        </div>

        {/* Summary Card */}
        <div className="p-6 sm:p-8 rounded-xl bg-white border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-[#0F2942] text-xs font-semibold uppercase tracking-wider mb-1.5">
                <Award className="w-4 h-4" />
                <span>Mestre Alto Padrão</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-slate-900 tabular-nums">
                {percentage}%{' '}
                <span className="text-base font-sans font-normal text-slate-500">concluído</span>
              </h2>
              <p className="text-sm text-slate-600 mt-1 tabular-nums">
                Você concluiu <strong className="text-slate-900">{completed}</strong> de {total} aulas disponíveis.
              </p>
            </div>

            <div>
              {isComplete ? (
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Programa concluído</span>
                </span>
              ) : (
                <Link
                  to="/members"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold text-sm transition-colors"
                >
                  <span>Continuar aulas</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>

          <div className="mt-6 w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full ${isComplete ? 'bg-emerald-600' : 'bg-[#0F2942]'} rounded-full transition-all duration-500`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Checklist */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-base font-serif font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-100">
            Histórico de aulas
          </h3>

          <div className="divide-y divide-slate-100">
            {lessons.map((lesson) => {
              const done = completedLessonIds.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-none border ${
                        done
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <BookOpen className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-medium truncate text-slate-900">
                        {lesson.title}
                      </h4>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {lesson.moduleTitle || 'Módulo do Curso'} · {lesson.durationMinutes || 15} min
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/members/lesson/${lesson.id}`}
                    className="text-xs font-semibold text-[#0F2942] hover:text-[#173B5E] flex-none"
                  >
                    {done ? 'Rever' : 'Assistir'}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
