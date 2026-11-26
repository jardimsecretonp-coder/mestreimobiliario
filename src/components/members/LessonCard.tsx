import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Clock, CheckCircle2, Edit } from 'lucide-react';
import { Lesson, getLessonThumbnail } from '../../services/courseStore';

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

export const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  moduleName,
  moduleCover,
  status = 'not_started',
  progressPercent = 0,
  size = 'standard',
  onQuickEdit,
  showEditButton = false
}) => {
  const thumb = getLessonThumbnail(lesson);
  const isLarge = size === 'large';

  return (
    <div className={`group relative bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300 shadow-lg flex flex-col ${isLarge ? 'md:flex-row' : ''}`}>
      <div className={`relative overflow-hidden bg-zinc-950 shrink-0 ${isLarge ? 'md:w-72 h-48 md:h-auto' : 'w-full h-40'}`}>
        <img 
          src={thumb} 
          alt={lesson.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
        
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
          <Link 
            to={`/members/lesson/${lesson.id}`}
            className="w-12 h-12 rounded-full bg-cyan-500 text-zinc-950 flex items-center justify-center shadow-lg shadow-cyan-500/40 transform scale-90 group-hover:scale-100 transition-transform"
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </Link>
        </div>

        {lesson.durationMinutes && (
          <div className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-black/70 backdrop-blur-md text-[10px] font-mono text-zinc-300 flex items-center gap-1 border border-zinc-800">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>{lesson.durationMinutes} min</span>
          </div>
        )}

        {status === 'completed' && (
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 backdrop-blur-md text-[10px] font-semibold text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Concluída</span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col justify-between flex-grow">
        <div>
          {moduleName && (
            <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 mb-1.5">{moduleName}</p>
          )}
          <Link to={`/members/lesson/${lesson.id}`}>
            <h4 className="text-white font-bold text-base group-hover:text-cyan-300 transition-colors line-clamp-2 mb-2">
              {lesson.title}
            </h4>
          </Link>
          <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed mb-4">
            {lesson.description || 'Aprenda os conceitos e práticas essenciais desta aula do Mestre Imobiliário.'}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80">
          <Link 
            to={`/members/lesson/${lesson.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Assistir Aula</span>
          </Link>

          {showEditButton && onQuickEdit && (
            <button
              onClick={() => onQuickEdit(lesson)}
              className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Edit className="w-3.5 h-3.5 text-amber-400" />
              <span>Editar Aula</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
