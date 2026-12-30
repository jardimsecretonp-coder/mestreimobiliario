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
    <section id={id} className="relative py-5 sm:py-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 px-4 sm:px-6 lg:px-8">
        <div>
          {badge && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-1">
              {badge}
            </p>
          )}
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-lg sm:text-xl font-serif font-semibold text-slate-900 tracking-tight">
              {title}
            </h2>
            {countText && (
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {countText}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="self-start sm:self-auto">{action}</div>}
      </div>

      {/* Slider Area */}
      <div className="relative max-w-7xl mx-auto">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label="Rolar para a esquerda"
            className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center bg-white hover:bg-[#0F2942] text-slate-700 hover:text-white border border-slate-200 hover:border-[#0F2942] shadow-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label="Rolar para a direita"
            className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center bg-white hover:bg-[#0F2942] text-slate-700 hover:text-white border border-slate-200 hover:border-[#0F2942] shadow-md transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-4 overflow-x-auto no-scrollbar scroll-smooth px-4 sm:px-6 lg:px-8 py-1 [&>*]:w-[280px] sm:[&>*]:w-[310px] [&>*]:shrink-0"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {children}
        </div>
      </div>
    </section>
  );
};
