import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, BookOpen, Clock, ArrowRight, Sparkles } from 'lucide-react';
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
      if (saved) {
        setCompletedLessonIds(JSON.parse(saved));
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const total = lessons.length;
  const completed = completedLessonIds.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isComplete = percentage === 100 && total > 0;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4 sm:px-6 md:px-8 pb-24">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
            Acompanhamento
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Meu Progresso no Curso
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Monitore seu avanço nas aulas e visualize o status para emissão do seu certificado.
          </p>
        </div>

        {/* Progress Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-1">
                <Award className="w-5 h-5" />
                <span>Mestre Abelheiro — Meliponicultura</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                {percentage}% <span className="text-lg font-normal text-zinc-400">concluído</span>
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Você concluiu <strong className="text-amber-400">{completed}</strong> de {total} aulas disponíveis.
              </p>
            </div>

            <div className="text-right">
              {isComplete ? (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-sm font-semibold">
                  <Sparkles className="w-4 h-4" />
                  <span>Curso Finalizado!</span>
                </div>
              ) : (
                <Link
                  to="/members"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm shadow-md transition-colors"
                >
                  <span>Continuar assistindo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-6 w-full h-3 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className={`h-full ${isComplete ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-amber-400'} rounded-full transition-all duration-500`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Detailed Lesson Checklist */}
        <div className="bg-zinc-900/60 rounded-2xl border border-zinc-800 p-6">
          <h3 className="text-lg font-bold text-white mb-4">
            Aulas Concluídas e Pendentes
          </h3>

          <div className="space-y-3">
            {lessons.map((lesson) => {
              const done = completedLessonIds.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    done
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                      : 'bg-zinc-900 border-zinc-800/80 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-none ${done ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}>
                      {done ? <CheckCircle2 className="w-5 h-5" /> : <BookOpen className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold truncate text-zinc-100">
                        {lesson.title}
                      </h4>
                      <span className="text-[11px] text-zinc-400">
                        {lesson.moduleTitle || 'Módulo do Curso'} • {lesson.durationMinutes || 15} min
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/members/lesson/${lesson.id}`}
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300 ml-4 flex-none"
                  >
                    {done ? 'Rever aula' : 'Assistir'}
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
