import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Clock, Award, BookOpen } from 'lucide-react';
import { getLessonThumbnail, Lesson } from '../../services/courseStore';
import defaultHeroImg from '../../assets/images/hero_architecture_estate_1798597066642.jpg';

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

const resolveSafeThumb = (rawUrl?: string) => {
  if (!rawUrl || rawUrl.includes('images.unsplash.com') || rawUrl.includes('mestre-abelheiro')) {
    return defaultHeroImg;
  }
  return rawUrl;
};

export const StreamingHero: React.FC<StreamingHeroProps> = ({
  userName = 'Corretor(a)',
  courseTitle,
  courseDescription,
  targetLesson,
  totalCompleted,
  completedLessonsCount,
  totalLessons = 0,
  onExploreCatalog,
}) => {
  const completed = completedLessonsCount ?? totalCompleted ?? 0;
  const thumb = resolveSafeThumb(targetLesson ? getLessonThumbnail(targetLesson) : undefined);

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Área de Membros · {courseTitle || 'Mestre Imobiliário'}
            </p>

            <h1 className="text-2xl sm:text-4xl font-serif font-semibold text-slate-900 tracking-tight leading-tight">
              Olá, {userName}. Continue sua formação comercial.
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl">
              {courseDescription ||
                'Retome de onde parou, revise roteiros de atendimento e aplique o método em suas negociações imobiliárias.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {targetLesson ? (
                <Link
                  to={`/members/lesson/${targetLesson.id}`}
                  className="bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold px-5 py-3 rounded-lg text-sm inline-flex items-center gap-2 transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span className="truncate max-w-[260px] sm:max-w-xs">
                    Continuar: {targetLesson.title}
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold px-5 py-3 rounded-lg text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Explorar módulos</span>
                </button>
              )}

              <div className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <Award className="w-4 h-4 text-[#0F2942]" />
                <span className="tabular-nums">
                  Progresso:{' '}
                  <strong className="text-slate-900 font-semibold">
                    {completed} de {totalLessons}
                  </strong>{' '}
                  aulas
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Link
              to={targetLesson ? `/members/lesson/${targetLesson.id}` : '/members'}
              className="block relative rounded-xl overflow-hidden border border-slate-200 group bg-slate-100 aspect-video"
            >
              <img
                src={thumb}
                alt={targetLesson ? targetLesson.title : courseTitle}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== defaultHeroImg) target.src = defaultHeroImg;
                }}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />

              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-14 h-14 rounded-full bg-white text-[#0F2942] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </span>
              </div>

              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white gap-2">
                <span className="font-medium truncate">
                  {targetLesson ? targetLesson.title : courseTitle}
                </span>
                {targetLesson?.durationMinutes && (
                  <span className="flex items-center gap-1 font-mono text-[11px] tabular-nums shrink-0 bg-slate-900/75 px-2 py-0.5 rounded">
                    <Clock className="w-3 h-3" />
                    {targetLesson.durationMinutes} min
                  </span>
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
