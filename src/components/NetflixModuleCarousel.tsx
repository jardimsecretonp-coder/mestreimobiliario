import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause, ArrowUpRight, Building2 } from 'lucide-react';
import { Module } from '../services/courseStore';

interface NetflixModuleCarouselProps {
  modules: Module[];
  getModuleCover: (mod: Module, index: number) => string;
  onSelectModule: (mod: Module) => void;
  lessonCounts?: Record<string, number>;
}

export const NetflixModuleCarousel: React.FC<NetflixModuleCarouselProps> = ({
  modules,
  getModuleCover,
  onSelectModule,
  lessonCounts = {},
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isInteractingRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  // Continuous buttery smooth Netflix-style auto-glide using requestAnimationFrame
  useEffect(() => {
    if (!isAutoPlaying || modules.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    const SPEED_PX_PER_SEC = 44;

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const el = trackRef.current;
      if (el && !isHoveredRef.current && !isTouchingRef.current && !isInteractingRef.current) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          el.scrollLeft += SPEED_PX_PER_SEC * dt;
          if (el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth;
          }
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isAutoPlaying, modules.length]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const pauseTemporarily = (ms = 3200) => {
    isInteractingRef.current = true;
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      isInteractingRef.current = false;
    }, ms);
  };

  const scrollByCard = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    pauseTemporarily(3200);
    const halfWidth = el.scrollWidth / 2;
    const distance = Math.min(el.clientWidth * 0.8, 330);

    if (direction === 'left' && el.scrollLeft < distance && halfWidth > 0) {
      el.scrollLeft += halfWidth;
    }

    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const loopedModules = [...modules, ...modules];

  return (
    <div className="relative w-full">
      {/* Header Controls Row */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-10">
        <div className="max-w-2xl min-w-0">
          <p className="text-sm font-semibold text-[#0F2942] mb-2 tracking-tight">
            Grade curricular completa
          </p>
          <h2 className="font-display text-[1.75rem] sm:text-4xl md:text-[2.75rem] font-bold tracking-[-0.03em] text-slate-900 leading-[1.1]">
            9 módulos para dominar cada etapa da venda.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Deslize ou toque em qualquer capa para ver a ementa detalhada e as aulas liberadas imediatamente após a matrícula.
          </p>
        </div>

        {/* Clean Carousel Navigation Controls — 44px touch targets */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-end">
          <button
            type="button"
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            aria-label={isAutoPlaying ? 'Pausar rolagem automática' : 'Retomar rolagem automática'}
            className="h-11 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAutoPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-[#0F2942]" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#0F2942] fill-current" />
                <span>Auto-rolar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => scrollByCard('left')}
            aria-label="Módulo anterior"
            className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-[#0F2942] hover:border-[#0F2942] text-slate-700 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard('right')}
            aria-label="Próximo módulo"
            className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-[#0F2942] hover:border-[#0F2942] text-slate-700 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Full-bleed Netflix-Style Horizontal Poster Stage */}
      <div
        className="relative w-full"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
      >
        {/* Subtle left/right white edge fade masks on desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-white via-white/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-white via-white/75 to-transparent"
        />

        <div
          ref={trackRef}
          onTouchStart={() => {
            isTouchingRef.current = true;
            pauseTemporarily(4200);
          }}
          onTouchEnd={() => {
            isTouchingRef.current = false;
            pauseTemporarily(4200);
          }}
          onTouchCancel={() => {
            isTouchingRef.current = false;
            pauseTemporarily(4200);
          }}
          onWheel={() => pauseTemporarily(2800)}
          className="flex items-stretch gap-3.5 sm:gap-5 overflow-x-auto no-scrollbar px-4 sm:px-6 lg:px-16 py-3 touch-pan-x"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {loopedModules.map((mod, loopIdx) => {
            const realIndex = loopIdx % modules.length;
            const modNumber = String(realIndex + 1).padStart(2, '0');
            const coverUrl = getModuleCover(mod, realIndex);
            const coverKey = `${mod.id}-${loopIdx}`;
            const cleanTitle = mod.title.includes('—')
              ? mod.title.split('—').slice(1).join('—').trim()
              : mod.title;
            const count = lessonCounts[mod.id] || 0;

            return (
              <button
                key={coverKey}
                type="button"
                onClick={() => onSelectModule(mod)}
                className="group relative w-[76vw] max-w-[280px] sm:w-[290px] sm:max-w-none md:w-[310px] aspect-[3/4] shrink-0 rounded-2xl overflow-hidden bg-slate-900 text-left ring-1 ring-slate-200/80 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F2942] focus-visible:outline-offset-4"
              >
                {/* Poster Image */}
                {!failedCovers[coverUrl] ? (
                  <img
                    src={coverUrl}
                    alt={cleanTitle}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setFailedCovers((prev) => ({ ...prev, [coverUrl]: true }))
                    }
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#0F2942] to-slate-900 flex items-center justify-center">
                    <Building2 className="w-12 h-12 text-white/25" />
                  </div>
                )}

                {/* Measured Cinematic Contrast Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/15 transition-opacity duration-300" />

                {/* Top Poster Header */}
                <div className="absolute top-3.5 left-4 right-4 sm:top-4 sm:left-5 sm:right-5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] sm:text-xs font-medium tracking-wider text-white/90 tabular-nums truncate">
                    Módulo {modNumber}
                    {count > 0 && (
                      <span className="text-white/65"> · {count} {count === 1 ? 'aula' : 'aulas'}</span>
                    )}
                  </span>
                  <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center opacity-90 group-hover:bg-white group-hover:text-[#0F2942] transition-all duration-200 shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                {/* Bottom Poster Editorial Content */}
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex flex-col justify-end">
                  <span
                    aria-hidden="true"
                    className="font-display text-3xl sm:text-4xl font-extrabold text-white/25 leading-none mb-1.5 sm:mb-2 tabular-nums select-none"
                  >
                    {modNumber}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug mb-1.5 sm:mb-2">
                    {cleanTitle}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-200/90 leading-relaxed line-clamp-2 mb-3.5 sm:mb-4">
                    {mod.description}
                  </p>
                  <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs font-semibold text-white">
                    <span>Explorar conteúdo</span>
                    <Play className="w-3.5 h-3.5 fill-current transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
