import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Clock, CheckCircle2, Edit } from 'lucide-react';
import { Lesson, getLessonThumbnail } from '../../services/courseStore';
import defaultCoverImg from '../../assets/images/editorial_negotiation_table_1798597065851.jpg';

export interface LessonCardProps {
  lesson: Lesson;
  moduleName?: string;
  moduleCover?: string;
  status?: 'not_started' | 'in_progress' | 'completed';
  progressPercent?: number;
  size?: 'standard' | 'large';
  onQuickEdit?: (lesson: Lesson) => void;
  showEditButton?: boolean;
}

const resolveSafeThumb = (rawUrl?: string) => {
  if (!rawUrl || rawUrl.includes('images.unsplash.com') || rawUrl.includes('mestre-abelheiro')) {
    return defaultCoverImg;
  }
  return rawUrl;
};

export const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  moduleName,
  status = 'not_started',
  size = 'standard',
  onQuickEdit,
  showEditButton = false,
}) => {
  const thumb = resolveSafeThumb(getLessonThumbnail(lesson));
  const isLarge = size === 'large';

  return (
    <article
      className={`group relative bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors flex flex-col ${
        isLarge ? 'md:flex-row' : ''
      }`}
    >
      <div
        className={`relative overflow-hidden bg-slate-100 shrink-0 ${
          isLarge ? 'md:w-72 h-48 md:h-auto' : 'w-full aspect-video'
        }`}
      >
        <img
          src={thumb}
          alt={lesson.title}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== defaultCoverImg) target.src = defaultCoverImg;
          }}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />

        <Link
          to={`/members/lesson/${lesson.id}`}
          aria-label={`Assistir ${lesson.title}`}
          className="absolute inset-0 flex items-center justify-center bg-slate-900/0 group-hover:bg-slate-900/35 transition-colors"
        >
          <span className="w-11 h-11 rounded-full bg-white text-[#0F2942] flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </span>
        </Link>

        {lesson.durationMinutes && (
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-slate-900/80 text-[11px] font-mono tabular-nums text-white inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {lesson.durationMinutes} min
          </span>
        )}

        {status === 'completed' && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-white/95 border border-emerald-200 text-[11px] font-medium text-emerald-700 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Concluída
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col justify-between flex-grow">
        <div>
          {moduleName && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1 truncate">
              {moduleName}
            </p>
          )}
          <Link to={`/members/lesson/${lesson.id}`}>
            <h4 className="text-slate-900 font-semibold text-base group-hover:text-[#0F2942] transition-colors line-clamp-2 mb-1.5 leading-snug">
              {lesson.title}
            </h4>
          </Link>
          <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed mb-4">
            {lesson.description ||
              'Conteúdo prático do programa Mestre Imobiliário para aplicação imediata em vendas.'}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <Link
            to={`/members/lesson/${lesson.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:text-[#173B5E] transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{status === 'completed' ? 'Rever aula' : 'Assistir aula'}</span>
          </Link>

          {showEditButton && onQuickEdit && (
            <button
              type="button"
              onClick={() => onQuickEdit(lesson)}
              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Edit className="w-3 h-3" />
              <span>Editar</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
