import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Play, Pause, Volume2, VolumeX, ShieldCheck, Check, Star, ChevronRight, 
  ArrowRight, Award, BookOpen, Users, Clock, Sparkles, CheckCircle2, Hexagon, X, Menu
} from 'lucide-react';
import { getTexts, fetchTexts, LandingTexts, subscribeToTexts } from '../../lib/landingStore';
import { mockModules, mockTestimonials, Module, Testimonial } from '../../data/mock';
import { PreRegisterModal } from '../../components/PreRegisterModal';
import { AsaasCheckoutModal } from '../../components/AsaasCheckoutModal';
import { getActiveAffiliateRef } from '../../modules/affiliates/affiliateTracker';

export default function LandingPage() {
    const vslVideoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | undefined>(undefined);
  const [vslVideoUrl, setVslVideoUrl] = useState<string | undefined>(undefined);
  const [texts, setTexts] = useState<LandingTexts | null>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);

  // Custom Player State for VSL
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Asaas Checkout Modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const handleCheckout = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    /* trackInitiateCheckout removed */
    setIsCheckoutOpen(true);
  };

  const togglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (vslVideoRef.current) {
      if (isPlaying) {
        vslVideoRef.current.pause();
      } else {
        vslVideoRef.current.play().catch(() => {});
        /* trackVideoPlay removed */
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (vslVideoRef.current) {
      vslVideoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  useEffect(() => {
    // First load from local storage for instant render
    const loadedTexts = getTexts();
    setTexts(loadedTexts);
    setVideoUrl(loadedTexts.videoBackgroundUrl || '');
    setVslVideoUrl(loadedTexts.vslVideoUrl || '');
    
    // Fetch fresh from Firestore immediately for mobile/other devices
    fetchTexts().then(freshTexts => {
      if (freshTexts) {
        setTexts(freshTexts);
        setVideoUrl(freshTexts.videoBackgroundUrl || '');
        setVslVideoUrl(freshTexts.vslVideoUrl || '');
      }
    }).catch(() => {});

    // Subscribe to Firestore updates
    const unsubscribe = subscribeToTexts((updatedTexts) => {
      setTexts(updatedTexts);
      setVideoUrl(updatedTexts.videoBackgroundUrl || '');
      setVslVideoUrl(updatedTexts.vslVideoUrl || '');
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (selectedModule) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; }
  }, [selectedModule]);



  const optimizeImgUrl = (url?: string, width = 600, quality = 75): string => {
    if (!url) return '';
    if (url.includes('images.unsplash.com')) {
      const base = url.split('?')[0];
      return `${base}?auto=format&fit=crop&w=${width}&q=${quality}`;
    }
    return url;
  };

  const getModuleCover = (mod: { id?: string; order?: number; thumbnail?: string; salesCoverUrl?: string } | null, index: number = 0): string => {
    if (!mod) return '/modules/module-1.jpg';
    const rawOrder = (mod && typeof mod.order === 'number' && !isNaN(mod.order)) ? mod.order : index + 1;
    const order = Math.min(Math.max(rawOrder, 1), 12);

    if (mod.salesCoverUrl) {
      return mod.salesCoverUrl;
    }

    const covers = texts?.moduleCovers || {};
    const modId = mod.id || '';
    const cand = (
      covers[modId] ||
      covers[`m${order}`] ||
      covers[`mod-${order}`] ||
      covers[`${order}`] ||
      covers[modId.replace(/^mod-?/, 'm')] ||
      covers[modId.replace(/^m/, 'mod-')] ||
      mod.thumbnail
    );

    return cand || `/modules/module-${order}.jpg`;
  };

  return (
    <div className="min-h-screen text-zinc-50 font-sans relative">
            
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/85 backdrop-blur-md border-b border-zinc-800/60 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Hexagon className="w-8 h-8 text-blue-500" fill="currentColor" />
            <span className="text-lg sm:text-xl font-serif font-bold tracking-wide">MESTRE IMOBILIÁRIO</span>
          </Link>

          {/* Links do Menu Central (Desktop) */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#o-curso" className="hover:text-blue-500 transition-colors">O Curso</a>
            <a href="#depoimentos" className="hover:text-blue-500 transition-colors">Depoimentos</a>
            <a href="#faq" className="hover:text-blue-500 transition-colors">FAQ</a>
          </div>

          {/* Ações da Direita (Visíveis no Mobile e Desktop) */}
          <div className="flex items-center gap-2 sm:gap-4">

            <Link 
              to="/login" 
              className="text-xs sm:text-sm font-medium hover:text-blue-500 transition-colors px-1.5 sm:px-2 py-1 text-zinc-300 hover:text-white"
            >
              Login
            </Link>

            <a 
              href="#oferta" 
              className="hidden sm:inline-flex bg-blue-500 hover:bg-blue-600 text-zinc-950 px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all active:scale-95"
            >
              COMEÇAR AGORA
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[100svh] flex flex-col pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden">


        <div className="relative z-10 max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 w-full my-auto">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-transparent/80 border border-zinc-800 text-xs font-medium text-blue-500 mb-6 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              Escola de Corretores de Alta Performance
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif font-bold leading-tight mb-4">
              Curso para Corretores <br/>
              <span className="text-blue-500">Mestre Imobiliário</span>
            </h1>
            <p className="text-xl md:text-2xl text-zinc-300 font-medium mb-4">
              {texts?.heroLeadTitle || "O Método Definitivo para Corretores de Alta Performance"}
            </p>
            <p className="text-lg text-zinc-400 mb-10 max-w-xl leading-relaxed">
              {texts?.heroLeadSubtitle || "Domine a prospecção ativa, técnicas avançadas de negociação, fechamento de alto padrão e venda de imóveis com consistência."}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <button onClick={handleCheckout} className="bg-blue-500 hover:bg-blue-600 text-zinc-950 px-8 py-4 rounded-xl font-bold text-center transition-all transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
                <Play className="w-5 h-5" fill="currentColor" />
                QUERO SER UM MESTRE
              </button>
              <a href="#o-curso" className="bg-zinc-800/80 hover:bg-zinc-700 text-white border border-zinc-700 px-8 py-4 rounded-xl font-bold text-center transition-all flex items-center justify-center">
                CONHECER O CURSO
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm text-zinc-400 font-medium">
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Prospecção de clientes</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Técnicas de fechamento</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Vendas de alto padrão</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Certificado oficial</div>
            </div>
          </div>
        </div>
      </section>

      {/* Streaming Experience Preview */}
      <section className="pt-16 pb-8 md:py-32 bg-transparent relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center gap-16">
          <div className="md:w-1/2">
            <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6">{texts?.heroTitle || "Aprenda como você assiste às suas séries favoritas."}</h2>
            <p className="text-xl text-zinc-400 mb-8">
              {texts?.heroSubtitle || "Você entra, escolhe uma aula e continua exatamente de onde parou."}
            </p>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-zinc-300"><Check className="text-blue-500 w-5 h-5"/> Player de vídeo em alta qualidade</li>
              <li className="flex items-center gap-3 text-zinc-300"><Check className="text-blue-500 w-5 h-5"/> Progresso salvo automaticamente</li>
              <li className="flex items-center gap-3 text-zinc-300"><Check className="text-blue-500 w-5 h-5"/> Acesso liberado no celular e computador</li>
            </ul>
          </div>
          <div className="w-full md:w-1/2 relative flex flex-col items-center">
            <div 
              className="w-full aspect-video bg-transparent rounded-xl shadow-2xl border border-zinc-800 overflow-hidden relative mb-8 group cursor-pointer"
              onClick={() => togglePlay()}
            >
              {texts?.vslCoverUrl && (
                <img 
                  src={optimizeImgUrl(texts.vslCoverUrl, 960, 80)} 
                  alt="Apresentação do Curso Mestre Imobiliário para Corretores" 
                  loading="eager"
                  decoding="async"
                  {...({ fetchpriority: "high" } as any)}
                  width="800"
                  height="450"
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 z-15 ${isPlaying ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-none'}`}
                  style={{ zIndex: 15 }}
                />
              )}

              {vslVideoUrl ? (
                <>
                  <video 
                    ref={vslVideoRef}
                    playsInline
                    preload="metadata"
                    className="relative z-10 w-full h-full object-cover"
                    src={vslVideoUrl} 
                    poster={texts?.vslCoverUrl}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />

                  {/* Glass Controls Bar (Bottom) - Always visible on mobile, hover on desktop */}
                  <div className="absolute z-30 bottom-4 left-4 right-4 flex justify-between items-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                    <button 
                      onClick={(e) => togglePlay(e)}
                      className="backdrop-blur-xl bg-white/10 hover:bg-white/20 text-white p-3 rounded-full border border-white/20 transition-all shadow-xl"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" fill="currentColor" /> : <Play className="w-5 h-5 ml-0.5" fill="currentColor" />}
                    </button>
                    
                    <button 
                      onClick={(e) => toggleMute(e)}
                      className="backdrop-blur-xl bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-full border border-white/20 transition-all flex items-center gap-2 text-sm font-medium shadow-xl"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="w-5 h-5" />
                          <span>Ativar Som</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-5 h-5" />
                          <span>Mudo</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <div className="relative z-20 w-full h-full flex items-center justify-center bg-black/50 backdrop-blur-sm">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            
            <a href="#oferta" className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-zinc-950 px-6 sm:px-8 py-4 rounded-xl text-base sm:text-lg font-bold transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] hover:shadow-[0_0_40px_rgba(245,158,11,0.5)] hover:-translate-y-1 flex items-center justify-center gap-2 sm:gap-3 text-center">
              <Play className="w-5 h-5 shrink-0" fill="currentColor" />
              <span>QUERO SER UM MESTRE IMOBILIÁRIO</span>
            </a>
          </div>
        </div>
      </section>


      {/* Modules Section */}
      <section id="o-curso" className="pt-8 pb-16 md:py-24 bg-transparent overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-blue-500 font-bold uppercase tracking-wider text-sm">O Que Você Vai Aprender</span>
              <h2 className="text-3xl md:text-5xl font-serif font-bold mt-4">Do primeiro atendimento ao fechamento <br/>de contratos de alto padrão.</h2>
            </div>
            <div className="flex gap-2 hidden md:flex">
              <button 
                onClick={() => {
                  const carousel = document.getElementById('modules-carousel');
                  if (carousel) carousel.scrollBy({ left: -360, behavior: 'smooth' });
                }}
                className="w-12 h-12 rounded-full border border-zinc-700 flex items-center justify-center hover:border-blue-500 hover:text-blue-500 transition-colors"
              >
                &larr;
              </button>
              <button 
                onClick={() => {
                  const carousel = document.getElementById('modules-carousel');
                  if (carousel) carousel.scrollBy({ left: 360, behavior: 'smooth' });
                }}
                className="w-12 h-12 rounded-full border border-zinc-700 flex items-center justify-center hover:border-blue-500 hover:text-blue-500 transition-colors"
              >
                &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div className="pl-6 md:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <div 
            id="modules-carousel"
            className="flex overflow-x-auto gap-6 pb-12 pt-4 pr-6 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] scroll-smooth"
          >
            {mockModules.map((mod, i) => {
              const coverUrl = getModuleCover(mod, i);
              
              return (
                <div 
                  key={mod.id} 
                  className="snap-start shrink-0 w-[85vw] sm:w-[320px] aspect-[3/4] rounded-2xl border border-zinc-800 hover:border-blue-500/50 transition-all duration-300 hover:-translate-y-2 group relative flex flex-col justify-end p-6 cursor-pointer overflow-hidden shadow-xl"
                  onClick={() => setSelectedModule(mod as unknown as Module)}
                >
                  <img 
                    src={optimizeImgUrl(coverUrl, 480, 75)} 
                    alt={mod.title}
                    loading="lazy"
                    decoding="async"
                    width="320"
                    height="426"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-overlay"></div>
                  
                  <div className="relative z-10 transform transition-transform duration-300 group-hover:translate-y-[-8px]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-blue-500 font-mono font-bold text-2xl drop-shadow-md">
                        {(i + 1).toString().padStart(2, '0')}
                      </span>
                      <Play className="w-10 h-10 text-white opacity-0 group-hover:opacity-100 transition-all duration-300 drop-shadow-lg scale-75 group-hover:scale-100" fill="currentColor" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-white drop-shadow-md leading-tight">{mod.title}</h3>
                    <p className="text-zinc-300 text-sm line-clamp-3 drop-shadow-md leading-relaxed">{mod.description}</p>
                  </div>
                </div>
              );
            })}
            
            {/* Right Spacer to allow last item to scroll into center comfortably */}
            <div className="w-[10vw] shrink-0 sm:w-[20vw]"></div>
          </div>
        </div>
      </section>


      
      {/* Instructor Section */}
      <section className="py-24 bg-transparent relative border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="absolute -inset-4 bg-blue-500/10 rounded-3xl blur-xl"></div>
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl bg-zinc-900">
                <img 
                  src={texts?.instructorPhotoUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80"} 
                  alt={texts?.instructorName || "Professor William Balduino - Mestre Imobiliário"} 
                  loading="lazy" 
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-400 mb-6 uppercase tracking-wider">
                {texts?.instructorTitle || "Mentor Oficial"}
              </div>
              <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6 text-white">
                Quem é {texts?.instructorName || "William Balduino"}?
              </h2>
              <p className="text-lg text-zinc-300 leading-relaxed mb-6">
                {texts?.instructorBio || "Especialista em vendas imobiliárias de alto padrão e formação de corretores de alta performance. Com anos de experiência prática no mercado imobiliário, William Balduino desenvolveu o método definitivo para transformar corretores iniciantes e experientes em verdadeiras máquinas de fechamento."}
              </p>
              {texts?.instructorBio2 && (
                <p className="text-zinc-400 leading-relaxed mb-8">
                  {texts.instructorBio2}
                </p>
              )}
              <div className="grid grid-cols-2 gap-6 pt-6 border-t border-zinc-800">
                <div>
                  <h4 className="text-3xl font-bold text-blue-400 mb-1">{texts?.instructorStat1Number || "+10 Anos"}</h4>
                  <p className="text-sm text-zinc-400">{texts?.instructorStat1Label || "De experiência no mercado imobiliário"}</p>
                </div>
                <div>
                  <h4 className="text-3xl font-bold text-blue-400 mb-1">{texts?.instructorStat2Number || "Milhares"}</h4>
                  <p className="text-sm text-zinc-400">{texts?.instructorStat2Label || "De corretores capacitados em todo o Brasil"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="depoimentos" className="py-24 bg-transparent border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-serif font-bold">Quem já escalou suas vendas com o Mestre Imobiliário</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {mockTestimonials.map((t: Testimonial) => (
              <div key={t.id} className="bg-transparent/50 p-8 rounded-2xl border border-zinc-800">
                <div className="flex text-blue-500 mb-6">
                  {[...Array(t.rating)].map((_, i) => <Star key={i} className="w-5 h-5" fill="currentColor" />)}
                </div>
                <p className="text-lg text-zinc-300 italic mb-8">"{t.content}"</p>
                <div className="flex items-center gap-4">
                  <img 
                    src={optimizeImgUrl(t.avatar, 120, 80)} 
                    alt={t.name} 
                    loading="lazy" 
                    decoding="async"
                    width="56"
                    height="56"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/abel-avatar.jpg';
                    }}
                    className="w-14 h-14 rounded-full object-cover bg-zinc-800" 
                  />
                  <div>
                    <h4 className="font-bold text-white">{t.name}</h4>
                    <p className="text-sm text-zinc-500">{t.profession} • {t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offer / CTA */}
      <div id="pre-cadastro" className="scroll-mt-20"></div>
      <section id="oferta" className="py-24 relative overflow-hidden bg-transparent">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=70')] opacity-10 bg-cover bg-center"></div>
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <div className="bg-transparent/90 backdrop-blur-xl p-10 md:p-16 rounded-3xl border border-blue-500/30 shadow-2xl shadow-blue-500/10 text-center">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-8">Tudo o que você precisa para dominar o mercado imobiliário</h2>
            
            <div className="grid md:grid-cols-2 gap-6 text-left mb-12 max-w-2xl mx-auto">
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-zinc-300"><Check className="text-green-500 w-5 h-5"/> Curso completo de alta performance</li>
                <li className="flex items-center gap-3 text-zinc-300"><Check className="text-green-500 w-5 h-5"/> Técnicas de prospecção e leads</li>
                <li className="flex items-center gap-3 text-zinc-300"><Check className="text-green-500 w-5 h-5"/> Aulas em vídeo HD</li>
                <li className="flex items-center gap-3 text-zinc-300"><Check className="text-green-500 w-5 h-5"/> Acesso pelo celular</li>
              </ul>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-zinc-300"><Check className="text-green-500 w-5 h-5"/> Área de membros exclusiva</li>
                <li className="flex items-center gap-3 text-zinc-300"><Check className="text-green-500 w-5 h-5"/> Certificado oficial</li>
              </ul>
            </div>

            <div className="mb-8">
              <span className="text-zinc-400 line-through text-xl">{texts?.priceDe || "De R$ 997,00"}</span>
              <div className="text-blue-500 flex justify-center items-end gap-2 mt-2">
                <span className="text-2xl font-bold">12x de</span>
                <span className="text-6xl font-bold">{texts?.pricePor || "R$ 97,00"}</span>
              </div>
              <p className="text-zinc-400 mt-2">{texts?.priceAvista || "ou R$ 997,00 à vista"}</p>
            </div>

            <button 
              onClick={handleCheckout}
              className="w-full md:w-auto bg-blue-500 hover:bg-blue-600 text-zinc-950 px-12 py-5 rounded-xl font-bold text-xl transition-all transform hover:scale-105 shadow-xl shadow-blue-500/20 disabled:opacity-50 flex items-center justify-center mx-auto"
            >
              {texts?.ctaText || "QUERO SER UM MESTRE IMOBILIÁRIO"}
            </button>
            <p className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-400">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              Garantia incondicional de 7 dias
            </p>


          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-transparent pt-20 pb-10 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <Hexagon className="w-8 h-8 text-blue-500" fill="currentColor" />
                <span className="text-xl font-serif font-bold tracking-wide">MESTRE IMOBILIÁRIO</span>
              </div>
              <p className="text-zinc-400 max-w-sm">
                A escola definitiva para corretores de imóveis que desejam dominar a alta performance, prospecção e fechamento de vendas.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-6">Navegação</h4>
              <ul className="space-y-3 text-zinc-400">
                <li><a href="#" className="hover:text-blue-500">Início</a></li>
                <li><a href="#o-curso" className="hover:text-blue-500">O Curso</a></li>
                <li><Link to="/blog" className="hover:text-blue-500">Blog Imobiliário</Link></li>
                <li><Link to="/login" className="hover:text-blue-500">Área de Membros (Login)</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-6">Legal</h4>
              <ul className="space-y-3 text-zinc-400">
                <li><a href="#" className="hover:text-blue-500">Termos de Uso</a></li>
                <li><a href="#" className="hover:text-blue-500">Política de Privacidade</a></li>
                <li><a href="#" className="hover:text-blue-500">Reembolso</a></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-zinc-600 text-sm border-t border-zinc-900 pt-8">
            <p>&copy; {new Date().getFullYear()} Mestre Imobiliário. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Module Modal (Netflix Style) */}
      {selectedModule && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedModule(null)}
          ></div>
          
          {/* Modal Content */}
          <div className="relative w-full max-w-4xl bg-zinc-950 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-zinc-800 flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button 
              onClick={() => setSelectedModule(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-black text-white rounded-full flex items-center justify-center backdrop-blur-md transition-colors border border-zinc-700"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Cover Area */}
            <div className="relative w-full shrink-0 h-64 sm:h-96 bg-zinc-900">
               <img 
                 src={optimizeImgUrl(getModuleCover(selectedModule, (selectedModule.order || 1) - 1), 960, 80)} 
                 alt={selectedModule.title}
                 loading="lazy"
                 decoding="async"
                 className="w-full h-full object-cover"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent"></div>
               
               <div className="absolute bottom-0 left-0 p-6 sm:p-10 w-full">
                  <span className="text-blue-500 font-mono font-bold text-xl sm:text-2xl drop-shadow-md mb-2 block">
                    Módulo {(selectedModule.order || 1).toString().padStart(2, '0')}
                  </span>
                  <h3 className="text-3xl sm:text-5xl font-serif font-bold text-white drop-shadow-lg leading-tight max-w-2xl">
                    {selectedModule.title}
                  </h3>
               </div>
            </div>
            
            {/* Content Area */}
            <div className="p-6 sm:p-10 overflow-y-auto bg-zinc-950">
              <div className="flex flex-col sm:flex-row gap-8">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6">
                    <span className="text-green-500 font-bold">100% Prático</span>
                    <span className="text-zinc-400">Acesso Imediato</span>
                    <span className="border border-zinc-700 text-zinc-300 px-2 py-0.5 rounded text-xs font-bold">HD</span>
                  </div>
                  <p className="text-zinc-300 text-lg leading-relaxed">
                    {selectedModule.description}
                  </p>
                </div>
                <div className="sm:w-1/3 flex flex-col gap-4 shrink-0">
                  <button 
                    onClick={handleCheckout}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-zinc-950 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg hover:-translate-y-1"
                  >
                    <Play className="w-5 h-5 shrink-0" fill="currentColor" />
                    <span>Garantir Acesso</span>
                  </button>
                  <p className="text-xs text-center text-zinc-500">
                    Clique no botão acima para ir direto para as opções de matrícula.
                  </p>
                </div>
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
