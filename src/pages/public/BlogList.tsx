import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Hexagon, 
  Search, 
  Clock, 
  Calendar, 
  Tag, 
  ArrowRight, 
  BookOpen, 
  ChevronRight, 
  Sparkles,
  Menu,
  X
} from 'lucide-react';
import { blogArticles, BlogArticle } from '../../data/blogArticles';

const CATEGORIES = [
  'Todos',
  'Iniciantes',
  'Espécies',
  'Caixas & Equipamentos',
  'Manejo & Alimentação',
  'Pragas & Saúde',
  'Mel & Renda'
] as const;

export default function BlogList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const articlesPerPage = 12;

  // Filter articles by category and search
  const filteredArticles = useMemo(() => {
    return blogArticles.filter((article) => {
      const matchesCategory = selectedCategory === 'Todos' || article.category === selectedCategory;
      const matchesSearch = 
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const totalPages = Math.ceil(filteredArticles.length / articlesPerPage);
  const paginatedArticles = useMemo(() => {
    const startIndex = (currentPage - 1) * articlesPerPage;
    return filteredArticles.slice(startIndex, startIndex + articlesPerPage);
  }, [filteredArticles, currentPage]);

  const featuredArticle = useMemo(() => {
    return blogArticles.find(a => a.featured) || blogArticles[0];
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500/30">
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

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-zinc-400 hover:text-amber-400 focus:outline-none"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex flex-col gap-4">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">Início</Link>
            <a href="/#o-curso" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">O Curso</a>
            <Link to="/loja" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">Loja</Link>
            <Link to="/blog" onClick={() => setMobileMenuOpen(false)} className="text-amber-400 font-bold">Blog</Link>
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-amber-400">Área de Membros</Link>
            <Link 
              to="/#oferta" 
              onClick={() => setMobileMenuOpen(false)}
              className="bg-amber-500 text-zinc-950 text-center py-2.5 rounded-lg font-bold"
            >
              COMEÇAR AGORA
            </Link>
          </div>
        )}
      </header>

      {/* Hero Banner Section */}
      <section className="pt-32 pb-12 md:pt-40 md:pb-16 bg-gradient-to-b from-amber-950/20 via-zinc-950 to-zinc-950 border-b border-zinc-800/60 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-500 uppercase tracking-widest mb-3">
            <Sparkles className="w-4 h-4" />
            Portal de Meliponicultura & Abelhas Nativas
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold text-zinc-100 leading-tight mb-4">
            Blog do <span className="text-amber-400">Mestre Abelheiro</span>
          </h1>
          <p className="text-base md:text-lg text-zinc-400 max-w-3xl leading-relaxed mb-8">
            Guias práticos, segredos de manejo, medidas de caixas INPA, identificação de espécies e multiplicação de colônias sem ferrão para transformar você em um especialista.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl relative">
            <Search className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Pesquise por espécie, manejo, medidas, forídeos..."
              className="w-full bg-zinc-900/90 border border-zinc-700/80 rounded-xl pl-12 pr-4 py-3.5 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all text-sm md:text-base shadow-inner"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-800 px-2 py-1 rounded"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-zinc-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Post (Only show on page 1 with no search filter) */}
        {!searchQuery && selectedCategory === 'Todos' && currentPage === 1 && (
          <div className="mb-14">
            <Link 
              to={`/blog/${featuredArticle.slug}`}
              className="group block bg-zinc-900/60 border border-zinc-800 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-300 shadow-xl hover:shadow-amber-500/10"
            >
              <div className="grid md:grid-cols-12 gap-0">
                <div className="md:col-span-7 h-64 md:h-96 relative overflow-hidden">
                  <img 
                    src={featuredArticle.image} 
                    alt={featuredArticle.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-amber-500 text-zinc-950 font-bold text-xs uppercase px-3 py-1 rounded-full tracking-wider shadow">
                      Artigo em Destaque
                    </span>
                  </div>
                </div>
                <div className="md:col-span-5 p-6 md:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 text-xs text-zinc-400 mb-3">
                      <span className="text-amber-400 font-semibold">{featuredArticle.category}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{featuredArticle.readingTime}</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-serif font-bold text-zinc-100 group-hover:text-amber-400 transition-colors mb-4 leading-snug">
                      {featuredArticle.title}
                    </h2>
                    <p className="text-sm md:text-base text-zinc-400 line-clamp-3 leading-relaxed mb-6">
                      {featuredArticle.excerpt}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                    <div className="flex items-center gap-3">
                      <img 
                        src={featuredArticle.author.avatar} 
                        alt={featuredArticle.author.name}
                        className="w-9 h-9 rounded-full object-cover border border-amber-500/40"
                      />
                      <div>
                        <p className="text-xs font-semibold text-zinc-200">{featuredArticle.author.name}</p>
                        <p className="text-[11px] text-zinc-400">{featuredArticle.date}</p>
                      </div>
                    </div>
                    <span className="text-amber-400 text-sm font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Ler Guia <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Articles Grid */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-xl font-bold font-serif text-zinc-200">
            {searchQuery ? `Resultados para "${searchQuery}" (${filteredArticles.length})` : `Todos os Artigos (${filteredArticles.length})`}
          </h2>
          <span className="text-xs text-zinc-400">Página {currentPage} de {totalPages || 1}</span>
        </div>

        {paginatedArticles.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/30 rounded-2xl border border-zinc-800/80">
            <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-zinc-300 mb-2">Nenhum artigo encontrado</h3>
            <p className="text-sm text-zinc-500 mb-6 max-w-md mx-auto">
              Não encontramos nenhum artigo correspondente à sua busca. Tente buscar por outros termos como "Jataí", "caixa" ou "xarope".
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Todos');
              }}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs px-5 py-2.5 rounded-lg transition-all"
            >
              Ver todos os 50 artigos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {paginatedArticles.map((article) => (
              <article 
                key={article.id}
                className="group bg-zinc-900/60 border border-zinc-800/80 rounded-2xl overflow-hidden hover:border-amber-500/40 hover:bg-zinc-900 transition-all duration-300 flex flex-col shadow-lg hover:shadow-amber-500/5 hover:-translate-y-1"
              >
                <Link to={`/blog/${article.slug}`} className="block relative h-48 overflow-hidden bg-zinc-950">
                  <img 
                    src={article.image} 
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="bg-zinc-950/80 backdrop-blur-md text-amber-400 text-[11px] font-bold px-2.5 py-1 rounded-md border border-amber-500/20">
                      {article.category}
                    </span>
                  </div>
                </Link>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 text-[11px] text-zinc-400 mb-2.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {article.date}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {article.readingTime}
                      </span>
                    </div>

                    <Link to={`/blog/${article.slug}`}>
                      <h3 className="font-serif font-bold text-lg text-zinc-100 group-hover:text-amber-400 transition-colors mb-2.5 line-clamp-2 leading-snug">
                        {article.title}
                      </h3>
                    </Link>

                    <p className="text-zinc-400 text-xs md:text-sm line-clamp-3 leading-relaxed mb-4">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img 
                        src={article.author.avatar} 
                        alt={article.author.name}
                        className="w-7 h-7 rounded-full object-cover border border-zinc-700"
                      />
                      <span className="text-xs text-zinc-300 font-medium">{article.author.name}</span>
                    </div>
                    <Link 
                      to={`/blog/${article.slug}`}
                      className="text-amber-400 hover:text-amber-300 text-xs font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                    >
                      Ler mais <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Anterior
            </button>
            
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                    currentPage === pageNum
                      ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Próxima
            </button>
          </div>
        )}

        {/* Bottom CTA Banner for Course */}
        <section className="mt-20 bg-gradient-to-r from-amber-950/40 via-zinc-900 to-zinc-900 border border-amber-500/30 rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-3xl relative z-10">
            <span className="text-amber-400 font-bold text-xs uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 inline-block mb-4">
              Acelere seu Aprendizado
            </span>
            <h2 className="text-2xl md:text-4xl font-serif font-bold text-zinc-100 mb-4 leading-tight">
              Quer Aprender Meliponicultura com Acompanhamento Direto do Mestre?
            </h2>
            <p className="text-sm md:text-base text-zinc-400 mb-8 leading-relaxed">
              Assista a aulas práticas em vídeo com o passo a passo exato de divisões, caixas, colheita de mel e manejo sanitário sem riscos para suas colônias. Acesso vitalício com certificado oficial.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Link
                to="/#oferta"
                className="w-full sm:w-auto text-center bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-8 py-3.5 rounded-xl text-sm transition-all shadow-xl shadow-amber-500/20 hover:scale-105"
              >
                QUERO ENTRAR NO CURSO AGORA
              </Link>
              <Link
                to="/loja"
                className="w-full sm:w-auto text-center bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold px-8 py-3.5 rounded-xl text-sm border border-zinc-700 transition-all"
              >
                Ver Caixas e Produtos na Loja
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-20 bg-zinc-950 border-t border-zinc-900 py-12 text-zinc-500 text-xs">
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
