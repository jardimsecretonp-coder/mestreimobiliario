import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ShieldCheck,
  Check,
  Minus,
  ArrowRight,
  ChevronDown,
  X,
  Menu,
  Building2,
  Clock,
  Lock,
} from 'lucide-react';
import { getTexts, fetchTexts, LandingTexts, subscribeToTexts } from '../../lib/landingStore';
import {
  mockModules,
  mockTestimonials,
  mockFaqs,
  Testimonial,
} from '../../data/mock';
import {
  Module,
  Lesson,
  getStoredModules,
  getStoredLessons,
  subscribeCourseStore,
  syncWithFirestore,
  isLessonBelongingToModule,
} from '../../services/courseStore';
import { NetflixModuleCarousel } from '../../components/NetflixModuleCarousel';
import { AsaasCheckoutModal } from '../../components/AsaasCheckoutModal';

const HERO_IMAGE = '/src/assets/images/hero_architecture_estate_1798597066642.jpg';
const ADVISORY_IMAGE = '/src/assets/images/editorial_negotiation_table_1798597065851.jpg';
const FALLBACK_MODULE_IMAGES = [
  '/src/assets/images/module_blueprint_study_1798597067177.jpg',
  '/src/assets/images/module_urban_skyline_1798597066367.jpg',
  '/src/assets/images/editorial_negotiation_table_1798597065851.jpg',
  '/src/assets/images/module_luxury_residence_1798597065805.jpg',
  '/src/assets/images/module_private_villa_1798597066883.jpg',
];

const TESTIMONIAL_HIGHLIGHTS: Record<string, string> = {
  t_1: 'Exclusividade em Alphaville',
  t_2: '2× mais conversão de visitas',
  t_3: 'Padronização de equipe (12 corretores)',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function LandingPage() {
  const vslVideoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [vslVideoUrl, setVslVideoUrl] = useState<string>('');
  const [texts, setTexts] = useState<LandingTexts | null>(null);
  const [modules, setModules] = useState<Module[]>(() => {
    const stored = getStoredModules();
    return stored.length > 0 ? stored : mockModules;
  });
  const [lessons, setLessons] = useState<Lesson[]>(getStoredLessons);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(mockFaqs[0]?.id || null);

  // VSL video state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Checkout Modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Failed image tracking for zero-broken-image fallback
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const handleCheckout = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setSelectedModule(null);
    setMobileMenuOpen(false);
    setIsCheckoutOpen(true);
  };

  const togglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!vslVideoUrl || !vslVideoRef.current) return;
    if (isPlaying) {
      vslVideoRef.current.pause();
    } else {
      vslVideoRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!vslVideoRef.current) return;
    vslVideoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  useEffect(() => {
    const loadedTexts = getTexts();
    setTexts(loadedTexts);
    setVideoUrl(loadedTexts.videoBackgroundUrl || '');
    setVslVideoUrl(loadedTexts.vslVideoUrl || '');

    fetchTexts()
      .then((freshTexts) => {
        if (freshTexts) {
          setTexts(freshTexts);
          setVideoUrl(freshTexts.videoBackgroundUrl || '');
          setVslVideoUrl(freshTexts.vslVideoUrl || '');
        }
      })
      .catch(() => {});

    const unsubscribeTexts = subscribeToTexts((updatedTexts) => {
      setTexts(updatedTexts);
      setVideoUrl(updatedTexts.videoBackgroundUrl || '');
      setVslVideoUrl(updatedTexts.vslVideoUrl || '');
    });

    const unsubscribeCourse = subscribeCourseStore(() => {
      const storedMods = getStoredModules();
      setModules(storedMods.length > 0 ? storedMods : mockModules);
      setLessons(getStoredLessons());
    });
    syncWithFirestore();

    return () => {
      unsubscribeTexts();
      unsubscribeCourse();
    };
  }, []);

  useEffect(() => {
    if (selectedModule || mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedModule, mobileMenuOpen]);

  const lessonCounts = useMemo(() => {
    const map: Record<string, number> = {};
    modules.forEach((m) => {
      map[m.id] = lessons.filter((l) => isLessonBelongingToModule(l, m)).length;
    });
    return map;
  }, [modules, lessons]);

  const selectedModuleLessons = useMemo(() => {
    if (!selectedModule) return [];
    return lessons
      .filter((l) => isLessonBelongingToModule(l, selectedModule))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [selectedModule, lessons]);

  const getModuleCover = (
    mod: { id?: string; order?: number; thumbnail?: string; salesCoverUrl?: string } | null,
    index = 0
  ): string => {
    const fallback = FALLBACK_MODULE_IMAGES[index % FALLBACK_MODULE_IMAGES.length];
    if (!mod) return fallback;
    const rawOrder = typeof mod.order === 'number' && !isNaN(mod.order) ? mod.order : index + 1;
    const order = Math.min(Math.max(rawOrder, 1), 12);

    if (mod.salesCoverUrl && !mod.salesCoverUrl.includes('unsplash.com')) {
      return mod.salesCoverUrl;
    }

    const covers = texts?.moduleCovers || {};
    const modId = mod.id || '';
    const candidate =
      covers[modId] ||
      covers[`m${order}`] ||
      covers[`mod-${order}`] ||
      covers[`${order}`] ||
      covers[modId.replace(/^mod-?/, 'm')] ||
      covers[modId.replace(/^m/, 'mod-')];

    if (candidate && !candidate.includes('unsplash.com')) {
      return candidate;
    }

    if (mod.thumbnail && !mod.thumbnail.includes('unsplash.com')) {
      return mod.thumbnail;
    }

    return fallback;
  };

  const bentoPillars = [
    {
      number: '01',
      title: 'Captação com exclusividade',
      description:
        'Abordagem direta com proprietários e apresentação de estudo comparativo para captar imóveis bem precificados sem disputa predatória.',
      cover: texts?.feature1CoverUrl,
    },
    {
      number: '02',
      title: 'Visitas que geram proposta',
      description:
        'Roteiro completo de qualificação prévia, condução consultiva no imóvel e fechamento de objeções de preço com firmeza.',
      cover: texts?.feature2CoverUrl,
    },
    {
      number: '03',
      title: 'Do sinal ao registro em cartório',
      description:
        'Checklist documental, aprovação de crédito bancário, FGTS e acompanhamento até a comissão cair na sua conta sem sustos.',
      cover: texts?.feature3CoverUrl,
    },
  ];

  const vslPoster =
    texts?.vslCoverUrl && !texts.vslCoverUrl.includes('unsplash.com')
      ? texts.vslCoverUrl
      : ADVISORY_IMAGE;

  const instructorPhoto =
    texts?.instructorPhotoUrl ||
    '/assets/aistudio/SaveClip.App_773209358_17897075637571993_6776315997914122731_n_118ca060.jpg';

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 h-16 sm:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <Link
            to="/"
            className="font-display text-lg sm:text-xl font-bold tracking-[-0.03em] text-slate-900 whitespace-nowrap shrink-0"
          >
            Mestre Imobiliário
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#metodologia"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Método
            </a>
            <a
              href="#o-curso"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Módulos
            </a>
            <a
              href="#mentor"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Mentor
            </a>
            <a
              href="#depoimentos"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Resultados
            </a>
            <Link
              to="/login"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Área do Aluno
            </Link>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#oferta"
              className="hidden md:inline-flex items-center justify-center bg-[#0F2942] hover:bg-[#173B5E] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Garantir vaga
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="md:hidden p-2 text-slate-700 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-5 space-y-4">
            <nav className="flex flex-col space-y-3 text-sm font-medium text-slate-700">
              <a href="#metodologia" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Método
              </a>
              <a href="#o-curso" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Módulos
              </a>
              <a href="#mentor" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Mentor
              </a>
              <a href="#depoimentos" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Resultados
              </a>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Área do Aluno
              </Link>
            </nav>
            <div className="pt-3 border-t border-slate-200">
              <a
                href="#oferta"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center bg-[#0F2942] hover:bg-[#173B5E] text-white px-5 py-3 rounded-xl text-sm font-semibold transition-colors"
              >
                Garantir vaga
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 1. HERO — Modern High-Converting Swiss-Tech Editorial */}
        <section
          className="relative bg-white pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden"
          style={{
            backgroundImage:
              'radial-gradient(rgba(15, 41, 66, 0.065) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        >
          <div className="max-w-6xl mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: High-Impact Proposition */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#0F2942] mb-5 tracking-tight">
                  Formação Comercial <span aria-hidden="true" className="mx-2 text-slate-300">/</span> Mercado Imobiliário
                </p>

                <h1 className="font-display text-[clamp(2.35rem,4.2vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.035em] text-slate-900 mb-6">
                  {texts?.heroLeadTitle ||
                    'Pare de depender da sorte. Domine o método completo da corretagem de alto padrão.'}
                </h1>

                <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed mb-8 max-w-xl">
                  {texts?.heroLeadSubtitle ||
                    'Da captação com exclusividade à assinatura em cartório: um treinamento prático para corretores que querem previsibilidade comercial, autoridade nas visitas e fechamentos consistentes.'}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="inline-flex items-center justify-center gap-2.5 bg-[#0F2942] hover:bg-[#173B5E] text-white px-7 py-4 rounded-xl text-sm font-semibold shadow-sm hover:shadow-md transition-all whitespace-nowrap cursor-pointer"
                  >
                    <span>{texts?.ctaText || 'Garantir minha matrícula'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#o-curso"
                    className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 px-6 py-4 rounded-xl text-sm font-semibold text-slate-800 border border-slate-200 hover:border-slate-300 transition-colors whitespace-nowrap"
                  >
                    <span>Explorar os 9 módulos</span>
                  </a>
                </div>

                {/* Clean Unboxed Trust Line */}
                <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
                  <span>Acesso imediato</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>9 módulos em alta definição</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>Garantia incondicional de 7 dias</span>
                </div>
              </div>

              {/* Right Column: Flagship Architectural Showcase */}
              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[340px] sm:min-h-[430px] rounded-2xl overflow-hidden border border-slate-200/90 shadow-xl shadow-slate-900/[0.06] bg-slate-100 group">
                  {videoUrl ? (
                    <video
                      src={videoUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover bg-video"
                    />
                  ) : !failedImages['hero'] ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Arquitetura residencial contemporânea de alto padrão"
                      referrerPolicy="no-referrer"
                      loading="eager"
                      decoding="async"
                      onError={() => markImageFailed('hero')}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-8 text-center">
                      <Building2 className="w-10 h-10 mb-3 text-slate-400" />
                      <span className="font-display text-lg font-semibold text-slate-700">
                        Mestre Imobiliário
                      </span>
                    </div>
                  )}

                  {/* Measured Bottom Scrim + Quick Preview Trigger */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                    <div className="text-white">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-white/75 mb-1">
                        Programa Completo · William Balduino
                      </p>
                      <p className="font-display text-base sm:text-lg font-semibold leading-snug">
                        Da prospecção ativa ao fechamento de alto ticket
                      </p>
                    </div>
                    <a
                      href="#metodologia"
                      aria-label="Assistir apresentação do método"
                      className="w-12 h-12 rounded-full bg-white text-[#0F2942] hover:scale-105 flex items-center justify-center shadow-lg transition-transform shrink-0"
                    >
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Quantified Proof Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pt-10 mt-14 border-t border-slate-200 bg-white/80 backdrop-blur-[2px]">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
                  09 módulos
                </p>
                <p className="text-sm text-slate-600 mt-1">Da captação à escritura em cartório</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
                  +10 anos
                </p>
                <p className="text-sm text-slate-600 mt-1">Experiência prática em vendas imobiliárias</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
                  100% online
                </p>
                <p className="text-sm text-slate-600 mt-1">Aulas gravadas em alta definição</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
                  7 dias
                </p>
                <p className="text-sm text-slate-600 mt-1">Garantia incondicional de reembolso</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. NETFLIX-STYLE AUTO-GLIDING MODULE CAROUSEL (SHOWSTOPPER) */}
        <section id="o-curso" className="bg-white border-t border-slate-200/80 py-20 md:py-28 overflow-x-clip">
          <NetflixModuleCarousel
            modules={modules}
            getModuleCover={getModuleCover}
            onSelectModule={(mod) => setSelectedModule(mod)}
            lessonCounts={lessonCounts}
          />

          <div className="max-w-6xl mx-auto px-6 mt-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8 border-t border-slate-200">
              <p className="text-sm text-slate-600">
                Todos os <strong className="text-slate-900 font-semibold">{modules.length} módulos</strong> e materiais de apoio são liberados imediatamente na sua área de membros.
              </p>
              <button
                type="button"
                onClick={handleCheckout}
                className="inline-flex items-center justify-center gap-2 bg-[#0F2942] hover:bg-[#173B5E] text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer self-start sm:self-auto"
              >
                <span>Liberar acesso completo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 3. ASYMMETRIC MODERN BENTO GRID & VIDEO SHOWCASE */}
        <section id="metodologia" className="bg-slate-50/80 border-t border-slate-200/80 py-20 md:py-28">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-[#0F2942] mb-2.5 tracking-tight">
                Como o método funciona
              </p>
              <h2 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-[-0.03em] text-slate-900 leading-[1.08] mb-4">
                {texts?.heroTitle ||
                  'Um método validado em campo — estruturado para a rotina real do corretor.'}
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                {texts?.heroSubtitle ||
                  'Aulas diretas em alta definição, roteiros aplicáveis imediatamente e organização por etapa da venda para você evoluir sem perder tempo com teoria vazia.'}
              </p>
            </div>

            {/* Asymmetric Bento Row 1: 7-col Video Stage + 5-col Contrasting Pillars */}
            <div className="grid lg:grid-cols-12 gap-5 mb-5">
              {/* Large Video / Editorial Showcase */}
              <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col">
                <div
                  className={`relative aspect-video w-full bg-slate-900 overflow-hidden group ${
                    vslVideoUrl ? 'cursor-pointer' : ''
                  }`}
                  onClick={() => vslVideoUrl && togglePlay()}
                >
                  {vslVideoUrl ? (
                    <>
                      <img
                        src={vslPoster}
                        alt="Apresentação do programa Mestre Imobiliário"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 z-10 ${
                          isPlaying ? 'opacity-0 pointer-events-none' : 'opacity-100'
                        }`}
                      />
                      <video
                        ref={vslVideoRef}
                        playsInline
                        preload="metadata"
                        className="relative z-0 w-full h-full object-cover"
                        src={vslVideoUrl}
                        poster={vslPoster}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                      />

                      {!isPlaying && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/25">
                          <span className="w-16 h-16 rounded-full bg-white text-[#0F2942] flex items-center justify-center shadow-xl transition-transform group-hover:scale-105">
                            <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                          </span>
                        </div>
                      )}

                      <div className="absolute z-30 bottom-4 left-4 right-4 flex justify-between items-center">
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                          className="bg-white/95 hover:bg-white text-slate-900 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isPlaying ? 'Pausar' : 'Assistir'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
                          className="bg-white/95 hover:bg-white text-slate-900 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span>{isMuted ? 'Ativar som' : 'Mudo'}</span>
                        </button>
                      </div>
                    </>
                  ) : !failedImages['vslPoster'] ? (
                    <img
                      src={vslPoster}
                      alt="Ambiente consultivo de negociação imobiliária"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onError={() => markImageFailed('vslPoster')}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-8">
                      <Building2 className="w-10 h-10 mb-2 text-slate-400" />
                      <span className="text-sm font-medium">Apresentação da Metodologia</span>
                    </div>
                  )}
                </div>

                <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-1">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-1">
                      Plataforma limpa, progresso automático
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Assista pelo computador ou celular entre visitas e retome exatamente de onde parou.
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-500 shrink-0 tabular-nums">
                    HD 1080p
                  </span>
                </div>
              </div>

              {/* Right Stacked Bento Tiles: Executive Navy Anchor + Pure White Card */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                <div className="bg-[#0F2942] text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between flex-1">
                  <div>
                    <p className="font-mono text-xs text-slate-300 mb-3">
                      Pilar central · Conversão
                    </p>
                    <h3 className="font-display text-2xl font-bold leading-snug mb-3">
                      Pare de brigar por comissão em imóveis abertos.
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Aprenda o posicionamento consultivo que convence proprietários a assinarem exclusividade e faz compradores confiarem na sua curadoria desde a primeira reunião.
                    </p>
                  </div>
                  <div className="pt-6 mt-6 border-t border-white/15 flex items-center justify-between text-xs text-slate-300">
                    <span>Roteiros reais de abordagem</span>
                    <span className="font-mono tabular-nums text-white">Módulos 02–05</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-xs text-slate-500 mb-2">
                      Blindagem jurídica · Cartório
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-900 leading-snug mb-2">
                      Fechamento seguro do sinal à escritura.
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Domine certidões, análise de crédito, uso de FGTS e trâmites bancários para nunca mais ver uma venda cair na reta final.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bento Row 2: 3 Structured Process Cards */}
            <div className="grid md:grid-cols-3 gap-5">
              {bentoPillars.map((pillar, idx) => (
                <div
                  key={pillar.number}
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col"
                >
                  {pillar.cover && !failedImages[`fc-${idx}`] && (
                    <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                      <img
                        src={pillar.cover}
                        alt={pillar.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => markImageFailed(`fc-${idx}`)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    <span className="font-mono text-xs font-medium text-[#0F2942] tabular-nums mb-3">
                      Etapa {pillar.number}
                    </span>
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-2 leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. BEFORE vs AFTER — Modern High-Converting Operational Shift */}
        <section className="bg-white border-t border-slate-200/80 py-20 md:py-28">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-[#0F2942] mb-2.5 tracking-tight">
                A mudança na prática
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.08]">
                A diferença entre correr atrás de leads e comandar a negociação.
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Without Method */}
              <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-8 sm:p-10">
                <p className="font-mono text-xs text-slate-500 mb-2">Cenário comum</p>
                <h3 className="font-display text-2xl font-bold text-slate-700 mb-6">
                  Atuação no improviso
                </h3>
                <ul className="space-y-4 text-sm sm:text-[15px] text-slate-600">
                  {[
                    'Depende exclusivamente de plantões, portais saturados ou sorte para gerar atendimento.',
                    'Apresenta imóveis sem roteiro e perde autoridade quando o cliente pede desconto.',
                    'Trabalha imóveis sem exclusividade e perde meses de esforço para outro corretor.',
                    'Sente insegurança na hora de conduzir documentação, financiamento e contrato.',
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Minus className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* With Method */}
              <div className="bg-white border border-[#0F2942]/25 rounded-2xl p-8 sm:p-10 shadow-sm">
                <p className="font-mono text-xs font-medium text-[#0F2942] mb-2">
                  Com o Mestre Imobiliário
                </p>
                <h3 className="font-display text-2xl font-bold text-slate-900 mb-6">
                  Operação previsível e consultiva
                </h3>
                <ul className="space-y-4 text-sm sm:text-[15px] text-slate-700">
                  {[
                    'Rotina clara de prospecção ativa e posicionamento digital que atrai compradores qualificados.',
                    'Visitas estruturadas com argumentos de valor que convertem em propostas formais.',
                    'Carteira enxuta com imóveis exclusivos, bem avaliados e alta liquidez.',
                    'Domínio técnico do financiamento e cartório para fechar com agilidade e gerar indicações.',
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-[#0F2942] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                      <span className="leading-relaxed font-medium text-slate-800">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. MENTOR SECTION — William Balduino */}
        <section id="mentor" className="bg-slate-50/80 border-t border-slate-200/80 py-20 md:py-28">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-lg shadow-slate-900/[0.05]">
                  {!failedImages['instructor'] ? (
                    <img
                      src={instructorPhoto}
                      alt={texts?.instructorName || 'William Balduino'}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onError={() => markImageFailed('instructor')}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500">
                      <span className="font-display text-3xl font-bold text-slate-700">WB</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="text-sm font-semibold text-[#0F2942] mb-2.5 tracking-tight">
                  {texts?.instructorTitle || 'Mentor e Especialista Imobiliário'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-[-0.03em] text-slate-900 leading-[1.08] mb-6">
                  Quem conduz sua formação: {texts?.instructorName || 'William Balduino'}
                </h2>
                <p className="text-base text-slate-600 leading-relaxed mb-5">
                  {texts?.instructorBio ||
                    'Especialista em vendas imobiliárias de médio e alto padrão e formação de corretores. Com mais de uma década de atuação direta em campo, William Balduino consolidou uma metodologia clara para estruturar a prospecção, elevar a qualidade do atendimento e dar previsibilidade ao fechamento de contratos.'}
                </p>
                {texts?.instructorBio2 && (
                  <p className="text-base text-slate-600 leading-relaxed mb-8">
                    {texts.instructorBio2}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200">
                  <div>
                    <p className="font-display text-3xl sm:text-4xl font-bold text-[#0F2942] tabular-nums tracking-tight mb-1">
                      {texts?.instructorStat1Number || '+10 anos'}
                    </p>
                    <p className="text-sm text-slate-600 leading-snug">
                      {texts?.instructorStat1Label || 'de atuação prática no mercado imobiliário'}
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-3xl sm:text-4xl font-bold text-[#0F2942] tabular-nums tracking-tight mb-1">
                      {texts?.instructorStat2Number || '9 módulos'}
                    </p>
                    <p className="text-sm text-slate-600 leading-snug">
                      {texts?.instructorStat2Label || 'do atendimento inicial à assinatura em cartório'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. QUANTIFIED SOCIAL PROOF / TESTIMONIALS */}
        <section id="depoimentos" className="bg-white border-t border-slate-200/80 py-20 md:py-28">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-14">
              <p className="text-sm font-semibold text-[#0F2942] mb-2.5 tracking-tight">
                Resultados em campo
              </p>
              <h2 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-[-0.03em] text-slate-900 leading-[1.08]">
                Quem aplica o método muda o padrão das próprias negociações.
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {mockTestimonials.map((t: Testimonial) => (
                <figure
                  key={t.id}
                  className="bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    {TESTIMONIAL_HIGHLIGHTS[t.id] && (
                      <p className="font-display text-sm font-bold text-[#0F2942] mb-4">
                        {TESTIMONIAL_HIGHLIGHTS[t.id]}
                      </p>
                    )}
                    <blockquote className="text-sm sm:text-[15px] text-slate-700 leading-relaxed mb-8">
                      “{t.content}”
                    </blockquote>
                  </div>

                  <figcaption className="flex items-center gap-3.5 pt-5 border-t border-slate-100">
                    <div
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-[#0F2942] shrink-0"
                    >
                      {getInitials(t.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{t.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {t.profession} · {t.city}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* 7. HIGH-CONVERTING OFFER STACK — Navy Focal Anchor on White */}
        <div id="pre-cadastro" className="scroll-mt-20" />
        <section id="oferta" className="bg-slate-50/80 border-t border-slate-200/80 py-20 md:py-28">
          <div className="max-w-5xl mx-auto px-6">
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl shadow-slate-900/[0.06] grid lg:grid-cols-12">
              {/* Left: Deliverable Stack */}
              <div className="lg:col-span-7 p-8 sm:p-10 md:p-12 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#0F2942] mb-2.5 tracking-tight">
                    Matrícula com liberação imediata
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.08] mb-4">
                    Tudo o que você recebe ao entrar hoje.
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
                    Acesso completo à plataforma Mestre Imobiliário com aulas organizadas, materiais de apoio e certificado incluso.
                  </p>

                  <ul className="space-y-3.5 text-sm sm:text-[15px] text-slate-700 mb-8">
                    {[
                      '9 módulos completos — da prospecção ativa ao pós-venda',
                      'Roteiros de qualificação, visita presencial e contorno de objeções',
                      'Módulo dedicado a certidões, financiamento bancário e cartório',
                      'Estratégias práticas de marketing imobiliário e parcerias',
                      'Acesso pelo computador ou celular com progresso salvo',
                      'Certificado de conclusão liberado automaticamente na plataforma',
                    ].map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-slate-100 text-[#0F2942] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 border-t border-slate-200 flex items-start gap-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <ShieldCheck className="w-5 h-5 text-[#0F2942] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900 font-semibold">Garantia incondicional de 7 dias.</strong>{' '}
                    Assista às aulas e teste o método na prática. Se não fizer sentido para você, devolvemos 100% do valor.
                  </span>
                </div>
              </div>

              {/* Right: High-Contrast Executive Navy Pricing Block */}
              <div className="lg:col-span-5 bg-[#0F2942] text-white p-8 sm:p-10 md:p-12 flex flex-col justify-center">
                <p className="font-mono text-xs text-slate-300 uppercase tracking-wider mb-3">
                  Acesso completo · Turma atual
                </p>

                {texts?.priceDe && (
                  <p className="text-sm text-slate-400 line-through tabular-nums">
                    {texts.priceDe}
                  </p>
                )}

                <div className="flex items-baseline gap-2 mt-1 mb-1">
                  <span className="text-base font-medium text-slate-300">12x de</span>
                  <span className="font-display text-4xl sm:text-5xl font-bold text-white tabular-nums tracking-tight">
                    {texts?.pricePor || 'R$ 29,70'}
                  </span>
                </div>

                <p className="text-sm text-slate-300 mb-8 tabular-nums">
                  {texts?.priceAvista || 'ou R$ 297,00 à vista'}
                </p>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full bg-white hover:bg-slate-100 text-[#0F2942] py-4 px-6 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>{texts?.ctaText || 'Garantir minha matrícula'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="mt-6 pt-5 border-t border-white/15 space-y-2 text-xs text-slate-300">
                  <p className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                    <span>Pagamento criptografado via PIX ou cartão</span>
                  </p>
                  <p className="text-slate-400">
                    Liberação imediata no e-mail cadastrado logo após a confirmação.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. CLEAN FAQ ACCORDION */}
        <section id="faq" className="bg-white border-t border-slate-200/80 py-20 md:py-28">
          <div className="max-w-3xl mx-auto px-6">
            <div className="mb-12">
              <p className="text-sm font-semibold text-[#0F2942] mb-2.5 tracking-tight">
                Dúvidas frequentes
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-900 leading-[1.08]">
                Tudo o que você precisa saber antes de começar.
              </h2>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {mockFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-base font-semibold text-slate-900">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed pr-8">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Modern Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-14">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-10 pb-10 border-b border-slate-200">
            <div className="md:col-span-6">
              <p className="font-display text-lg font-bold tracking-[-0.02em] text-slate-900 mb-3">
                Mestre Imobiliário
              </p>
              <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
                Formação profissional para corretores de imóveis focada em prospecção estruturada, atendimento consultivo e fechamento seguro.
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold text-slate-900 mb-4">Navegação</h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <a href="#o-curso" className="hover:text-slate-900 transition-colors">
                    Módulos do Curso
                  </a>
                </li>
                <li>
                  <a href="#metodologia" className="hover:text-slate-900 transition-colors">
                    Metodologia
                  </a>
                </li>
                <li>
                  <a href="#mentor" className="hover:text-slate-900 transition-colors">
                    Mentor
                  </a>
                </li>
                <li>
                  <Link to="/login" className="hover:text-slate-900 transition-colors">
                    Área do Aluno
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold text-slate-900 mb-4">Institucional</h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <a href="#faq" className="hover:text-slate-900 transition-colors">
                    Perguntas Frequentes
                  </a>
                </li>
                <li>
                  <a href="#oferta" className="hover:text-slate-900 transition-colors">
                    Garantia de 7 dias
                  </a>
                </li>
                <li>
                  <Link to="/afiliado/login" className="hover:text-slate-900 transition-colors">
                    Portal de Parceiros
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} Mestre Imobiliário. Todos os direitos reservados.</p>
            <p>Formação Online para Corretores de Imóveis</p>
          </div>
        </div>
      </footer>

      {/* Module Detail Modal — Modern Syllabus Preview */}
      {selectedModule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSelectedModule(null)}
          />
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <button
              type="button"
              onClick={() => setSelectedModule(null)}
              aria-label="Fechar detalhes do módulo"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-slate-700 border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/9] w-full bg-slate-100 border-b border-slate-200 shrink-0 overflow-hidden relative">
              <img
                src={getModuleCover(selectedModule, (selectedModule.order || 1) - 1)}
                alt={selectedModule.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <p className="font-mono text-xs text-white/80 tabular-nums mb-1">
                  Módulo {(selectedModule.order || 1).toString().padStart(2, '0')} · Acesso imediato
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                  {selectedModule.title.includes('—')
                    ? selectedModule.title.split('—').slice(1).join('—').trim()
                    : selectedModule.title}
                </h3>
              </div>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {selectedModule.description}
              </p>

              {selectedModuleLessons.length > 0 && (
                <div>
                  <p className="font-mono text-xs text-slate-500 uppercase tracking-wider mb-3">
                    Aulas incluídas neste módulo
                  </p>
                  <ul className="divide-y divide-slate-100 border-t border-b border-slate-200">
                    {selectedModuleLessons.map((lesson, idx) => (
                      <li
                        key={lesson.id}
                        className="py-3 flex items-center justify-between gap-4 text-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-slate-800 font-medium truncate">
                            {lesson.title}
                          </span>
                        </div>
                        {lesson.durationMinutes && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500 tabular-nums shrink-0">
                            <Clock className="w-3 h-3" />
                            {lesson.durationMinutes} min
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <p className="text-xs text-slate-500">
                  Incluído na matrícula completa com garantia de 7 dias.
                </p>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full sm:w-auto bg-[#0F2942] hover:bg-[#173B5E] text-white px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Garantir minha matrícula</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AsaasCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        texts={texts}
      />
    </div>
  );
}
