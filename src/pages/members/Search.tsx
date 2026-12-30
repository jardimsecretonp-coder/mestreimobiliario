import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, X, AlertCircle } from 'lucide-react';
import { Lesson, getStoredLessons, subscribeCourseStore } from '../../services/courseStore';
import { LessonCard } from '../../components/members/LessonCard';

export const MemberSearch: React.FC = () => {
  const [queryText, setQueryText] = useState('');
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

  const filtered = lessons.filter((l) => {
    if (!queryText.trim()) return true;
    const q = queryText.toLowerCase().trim();
    return (
      l.title.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q) ||
      (l.moduleTitle && l.moduleTitle.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8 pb-20">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-[0.16em]">
            Catálogo
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-900 mt-1">
            Pesquisar aulas
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Encontre aulas específicas por tema, etapa da venda, objeção ou roteiro comercial.
          </p>
        </div>

        <div className="relative max-w-xl">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Digite um tema (ex: prospecção, objeções, financiamento, visitas)..."
            className="w-full pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2942]"
            autoFocus
          />
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              aria-label="Limpar busca"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-xl border border-slate-200">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-slate-900 font-medium">
              Nenhuma aula encontrada para "{queryText}"
            </p>
            <p className="text-xs text-slate-500 mt-1">Experimente outros termos de busca.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 pt-2">
            {filtered.map((lesson) => {
              const done = completedLessonIds.includes(lesson.id);
              return (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  status={done ? 'completed' : 'not_started'}
                  progressPercent={done ? 100 : 0}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
