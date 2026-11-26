import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface LessonRowProps {
  id?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  countText?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export const LessonRow: React.FC<LessonRowProps> = ({
  id,
  title,
  subtitle,
  badge,
  countText,
  action,
  children,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollContainerRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [children]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = el.clientWidth * 0.75;
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section id={id} className="relative py-4 sm:py-6 group/row">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 mb-3 px-4 sm:px-6 md:px-8">
        <div>
          <div className="flex items-center gap-2">
            {badge && (
              <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded">
                {badge}
              </span>
            )}
            <h2 className="text-lg sm:text-xl font-bold text-zinc-100 tracking-tight flex items-center gap-2">
              {title}
            </h2>
            {countText && (
              <span className="text-xs font-normal text-zinc-500">
                ({countText})
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="self-start sm:self-auto">{action}</div>}
      </div>

      {/* Slider Area */}
      <div className="relative">
        {/* Left Arrow Button (Desktop only) */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label="Rolar para a esquerda"
            className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full items-center justify-center bg-zinc-950/85 hover:bg-amber-500 text-zinc-200 hover:text-zinc-950 border border-zinc-700/80 hover:border-amber-400 shadow-xl backdrop-blur-md transition-all duration-200 transform hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 -translate-x-0.5" />
          </button>
        )}

        {/* Right Arrow Button (Desktop only) */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label="Rolar para a direita"
            className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full items-center justify-center bg-zinc-950/85 hover:bg-amber-500 text-zinc-200 hover:text-zinc-950 border border-zinc-700/80 hover:border-amber-400 shadow-xl backdrop-blur-md transition-all duration-200 transform hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6 translate-x-0.5" />
          </button>
        )}

        {/* Horizontal Scroll Track */}
        <div
          ref={scrollContainerRef}
          className="flex items-start gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth px-4 sm:px-6 md:px-8 py-2 -my-2"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {children}
        </div>
      </div>
    </section>
  );
};
