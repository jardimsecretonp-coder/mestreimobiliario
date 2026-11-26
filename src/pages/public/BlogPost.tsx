import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Hexagon, 
  Clock, 
  Calendar, 
  Share2, 
  ArrowLeft, 
  Check, 
  ChevronRight, 
  Sparkles,
  BookOpen,
  ArrowRight,
  Menu,
  X
} from 'lucide-react';
import { blogArticles, BlogArticle } from '../../data/blogArticles';

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Find article by slug
  const article = useMemo(() => {
    return blogArticles.find(a => a.slug === slug);
  }, [slug]);

  // Related articles in the same category
  const relatedArticles = useMemo(() => {
    if (!article) return [];
    return blogArticles
      .filter(a => a.id !== article.id && a.category === article.category)
      .slice(0, 3);
  }, [article]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Update dynamic page title and meta description
  useEffect(() => {
    if (article) {
      document.title = `${article.title} | Blog Mestre Abelheiro`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', article.excerpt);
      }
    }
  }, [article]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`*${article?.title}*\n\nLeia este guia completo no Blog do Mestre Abelheiro:\n${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  if (!article) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
        <BookOpen className="w-16 h-16 text-amber-500/50 mb-4 animate-bounce" />
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-zinc-100 mb-2">Artigo não encontrado</h1>
        <p className="text-zinc-400 text-sm max-w-md mb-6">
          O artigo que você está procurando pode ter sido movido ou o link está incorreto.
        </p>
        <Link 
          to="/blog"
          className="bg-amber-500 hover:bg-amber-600 text-zinc-950 px-6 py-3 rounded-xl font-bold text-sm transition-all"
        >
          Voltar para o Blog
        </Link>
      </div>
    );
  }

  const fullImageUrl = article.image.startsWith('http') 
    ? article.image 
    : `https://www.mestreabelheiro.com.br${article.image}`;

  // Schema.org BlogPosting Structured Data for Google
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    image: fullImageUrl,
    datePublished: '2026-09-29T08:00:00+00:00',
    dateModified: '2026-09-29T08:00:00+00:00',
    author: {
      '@type': 'Person',
      name: article.author.name,
      jobTitle: article.author.role
    },
    publisher: {
      '@type': 'Organization',
      name: 'Mestre Abelheiro',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.mestreabelheiro.com.br/mestre-abelheiro-capa.png'
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://www.mestreabelheiro.com.br/blog/${article.slug}`
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500/30">
      {/* Schema.org BlogPosting Injection */}
      <script 
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <Hexagon className="w-8 h-8 text-amber-500 transition-transform group-hover:rotate-12" fill="currentColor" />
            <span className="text-xl font-serif font-bold tracking-wide text-zinc-100">MESTRE ABELHEIRO</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link to="/" className="text-zinc-400 hover:text-amber-400 transition-colors">Início</Link>
            <a href="/#o-curso" className="text-zinc-400 hover:text-amber-400 transition-colors">O Curso</a>
            <Link to="/loja" className="text-zinc-400 hover:text-amber-400 transition-colors">Loja</Link>
            <Link to="/blog" className="text-amber-400 font-bold border-b-2 border-amber-500 pb-1">Blog</Link>
            <Link to="/login" className="text-zinc-400 hover:text-amber-400 transition-colors">Área de Membros</Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link 
              to="/#oferta" 
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-lg shadow-amber-500/20 hover:scale-105"
            >
              COMEÇAR AGORA
            </Link>
          </div>

          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-zinc-400 hover:text-amber-400 focus:outline-none"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex flex-col gap-4">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">Início</Link>
            <a href="/#o-curso" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">O Curso</a>
            <Link to="/loja" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">Loja</Link>
            <Link to="/blog" onClick={() => setMobileMenuOpen(false)} className="text-amber-400 font-bold">Blog</Link>
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">Área de Membros</Link>
          </div>
        )}
      </header>

      {/* Article Main Container */}
      <main className="pt-28 pb-20 max-w-4xl mx-auto px-6">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-zinc-400 mb-6 flex-wrap">
          <Link to="/" className="hover:text-amber-400 transition-colors">Início</Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <Link to="/blog" className="hover:text-amber-400 transition-colors">Blog</Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-amber-400 font-medium">{article.category}</span>
        </nav>

        {/* Back Link */}
        <Link 
          to="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-amber-400 transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Voltar para todos os artigos
        </Link>

        {/* Header Details */}
        <div className="mb-8">
          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold px-3 py-1 rounded-md uppercase tracking-wider inline-block mb-4">
            {article.category}
          </span>
          <h1 className="text-2xl md:text-4xl lg:text-5xl font-serif font-bold text-zinc-100 leading-tight mb-6">
            {article.title}
          </h1>
          <p className="text-base md:text-lg text-zinc-400 leading-relaxed mb-6">
            {article.excerpt}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-zinc-800">
            <div className="flex items-center gap-3">
              <img 
                src={article.author.avatar} 
                alt={article.author.name}
                className="w-11 h-11 rounded-full object-cover border border-amber-500/40"
              />
              <div>
                <p className="text-sm font-bold text-zinc-200">{article.author.name}</p>
                <p className="text-xs text-zinc-500">{article.author.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-zinc-500" />
                {article.date}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-zinc-500" />
                {article.readingTime}
              </span>
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative rounded-2xl overflow-hidden mb-10 shadow-2xl border border-zinc-800 bg-zinc-900">
          <img 
            src={article.image} 
            alt={article.title}
            className="w-full h-72 md:h-96 object-cover"
          />
        </div>

        {/* Action Bar (Share Buttons) */}
        <div className="flex items-center justify-between bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 mb-10">
          <span className="text-xs font-semibold text-zinc-400 flex items-center gap-2">
            <Share2 className="w-4 h-4 text-amber-500" />
            Compartilhe este conhecimento:
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShareWhatsApp}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
              WhatsApp
            </button>
            <button
              onClick={handleCopyLink}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copiado!
                </>
              ) : (
                'Copiar Link'
              )}
            </button>
          </div>
        </div>

        {/* Article Body Content */}
        <article className="prose prose-invert prose-amber max-w-none mb-12 text-zinc-300 leading-relaxed text-base md:text-lg">
          <div 
            className="space-y-6"
            dangerouslySetInnerHTML={{
              __html: article.content
                .replace(/^### (.*$)/gim, '<h3 class="text-xl md:text-2xl font-serif font-bold text-amber-400 mt-8 mb-4">$1</h3>')
                .replace(/^## (.*$)/gim, '<h2 class="text-2xl md:text-3xl font-serif font-bold text-zinc-100 mt-10 mb-4 pb-2 border-b border-zinc-800">$1</h2>')
                .replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-amber-500 bg-amber-500/5 p-4 rounded-r-lg my-6 text-zinc-300 italic text-base">$1</blockquote>')
                .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-zinc-100">$1</strong>')
                .replace(/\*(.*?)\*/g, '<em class="italic text-zinc-300">$1</em>')
                .replace(/\n\n/g, '<p class="mb-4 text-zinc-300 leading-relaxed"></p>')
            }}
          />
        </article>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-2 pt-6 pb-8 border-t border-zinc-800">
          <span className="text-xs text-zinc-500 font-semibold mr-2">Tags:</span>
          {article.tags.map((tag) => (
            <span 
              key={tag}
              className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs px-3 py-1 rounded-md"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Author Bio Box */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-14">
          <img 
            src={article.author.avatar} 
            alt={article.author.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-amber-500"
          />
          <div className="text-center sm:text-left">
            <h4 className="font-serif font-bold text-lg text-zinc-100 mb-1">{article.author.name}</h4>
            <p className="text-xs text-amber-500 font-semibold mb-3">{article.author.role}</p>
            <p className="text-xs md:text-sm text-zinc-400 leading-relaxed">
              Dedicado ao resgate, manejo sustentável e multiplicação de abelhas nativas sem ferrão em todo o Brasil. Fundador da Escola Mestre Abelheiro, com mais de 10 anos de experiência prática em meliponários.
            </p>
          </div>
        </div>

        {/* Mid/End CTA Banner */}
        <section className="bg-gradient-to-r from-amber-950/50 via-zinc-900 to-zinc-900 border border-amber-500/40 rounded-2xl p-8 mb-16 relative overflow-hidden shadow-2xl">
          <div className="max-w-2xl relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-md border border-amber-500/20 inline-block mb-3">
              Passo a Passo Prático em Vídeo
            </span>
            <h3 className="text-xl md:text-2xl font-serif font-bold text-zinc-100 mb-3">
              Gostou desse conteúdo? Aprenda tudo na prática no Curso Oficial!
            </h3>
            <p className="text-xs md:text-sm text-zinc-400 mb-6 leading-relaxed">
              Tenha acesso a mais de 40 aulas gravadas em meliponário real, material de apoio, suporte direto para tirar dúvidas de divisões e certificado reconhecido.
            </p>
            <Link
              to="/#oferta"
              className="inline-block bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-6 py-3 rounded-xl text-xs md:text-sm transition-all shadow-lg shadow-amber-500/20 hover:scale-105"
            >
              GARANTIR MINHA VAGA NO CURSO
            </Link>
          </div>
        </section>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="pt-8 border-t border-zinc-800">
            <h3 className="text-xl font-serif font-bold text-zinc-200 mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Artigos Relacionados em {article.category}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/blog/${rel.slug}`}
                  className="group bg-zinc-900/50 border border-zinc-800/80 rounded-xl overflow-hidden hover:border-amber-500/40 transition-all flex flex-col"
                >
                  <div className="h-36 overflow-hidden">
                    <img 
                      src={rel.image} 
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] text-amber-400 font-semibold mb-1">{rel.category}</p>
                      <h4 className="font-serif font-bold text-sm text-zinc-100 group-hover:text-amber-400 transition-colors line-clamp-2 mb-2 leading-snug">
                        {rel.title}
                      </h4>
                    </div>
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1 group-hover:text-amber-400 pt-2">
                      Ler artigo <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-12 text-zinc-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Hexagon className="w-5 h-5 text-amber-500" fill="currentColor" />
            <span className="font-serif font-bold text-zinc-300">MESTRE ABELHEIRO</span>
            <span>— Todos os direitos reservados.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-amber-400 transition-colors">Início</Link>
            <a href="/#o-curso" className="hover:text-amber-400 transition-colors">Curso</a>
            <Link to="/loja" className="hover:text-amber-400 transition-colors">Loja</Link>
            <Link to="/blog" className="text-amber-400 font-semibold">Blog</Link>
            <Link to="/login" className="hover:text-amber-400 transition-colors">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
