import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Clock, Award, BookOpen, Sparkles } from 'lucide-react';
import { getLessonThumbnail, Lesson } from '../../services/courseStore';

interface StreamingHeroProps {
  userName?: string;
  courseTitle: string;
  courseDescription?: string;
  targetLesson?: Lesson | null;
  totalCompleted?: number;
  totalLessons?: number;
  hasStarted?: boolean;
  completedLessonsCount?: number;
  progressPercent?: number;
  onExploreCatalog?: () => void;
}

export const StreamingHero: React.FC<StreamingHeroProps> = ({
  userName = 'Corretor(a)',
  courseTitle,
  courseDescription,
  targetLesson,
  totalCompleted = 0,
  totalLessons = 0
}) => {
  const thumb = targetLesson ? getLessonThumbnail(targetLesson) : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="relative bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-10 mb-8">
      <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Área de Membros • Mestre Imobiliário</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Olá, {userName}! Pronto para elevar seu patamar nas vendas?
          </h1>

          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-xl">
            {courseDescription || 'Continue sua jornada de alta performance. Assista à próxima aula recomendada e domine o mercado imobiliário de alto padrão.'}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            {targetLesson ? (
              <Link
                to={`/members/lesson/${targetLesson.id}`}
                className="bg-cyan-500 hover:bg-cyan-400 active:scale-98 text-zinc-950 font-bold px-6 py-3.5 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/30 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Continuar: {targetLesson.title}</span>
              </Link>
            ) : (
              <Link
                to="/members"
                className="bg-cyan-500 hover:bg-cyan-400 active:scale-98 text-zinc-950 font-bold px-6 py-3.5 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/30 transition-all cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Explorar Módulos</span>
              </Link>
            )}

            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-xs text-zinc-300">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>Progresso: <strong className="text-white">{totalCompleted} de {totalLessons}</strong> aulas</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative rounded-2xl overflow-hidden border border-zinc-700/80 shadow-2xl group bg-zinc-950 aspect-video">
            <img 
              src={thumb} 
              alt="Destaque" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            <div className="absolute inset-0 flex items-center justify-center">
              {targetLesson ? (
                <Link
                  to={`/members/lesson/${targetLesson.id}`}
                  className="w-14 h-14 rounded-full bg-cyan-500 text-zinc-950 flex items-center justify-center shadow-xl shadow-cyan-500/50 transform group-hover:scale-110 transition-transform"
                >
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </Link>
              ) : (
                <div className="w-14 h-14 rounded-full bg-cyan-500 text-zinc-950 flex items-center justify-center shadow-xl shadow-cyan-500/50">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </div>
              )}
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-zinc-200">
              <span className="font-semibold truncate pr-2">{targetLesson ? targetLesson.title : courseTitle}</span>
              {targetLesson?.durationMinutes && (
                <span className="flex items-center gap-1 font-mono shrink-0 bg-black/60 px-2 py-0.5 rounded-md">
                  <Clock className="w-3 h-3 text-cyan-400" />
                  {targetLesson.durationMinutes} min
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
