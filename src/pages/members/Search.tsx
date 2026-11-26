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
      if (saved) {
        setCompletedLessonIds(JSON.parse(saved));
      }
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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-8 px-4 sm:px-6 md:px-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Pesquisar Aulas
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Encontre aulas específicas por tema, espécie de abelha, manejo ou material.
          </p>
        </div>

        {/* Input */}
        <div className="relative max-w-xl">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Digite algo (ex: alimentação, jataí, própolis, divisão)..."
            className="w-full pl-11 pr-10 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
            autoFocus
          />
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800">
            <AlertCircle className="w-10 h-10 text-zinc-500 mx-auto mb-2" />
            <p className="text-zinc-300 font-medium">Nenhuma aula encontrada para "{queryText}"</p>
            <p className="text-xs text-zinc-500 mt-1">Experimente outros termos de busca.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4">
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
