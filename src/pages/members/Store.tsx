import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Tag,
  Search,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  X,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { Product, getStoredProducts, subscribeCourseStore } from '../../services/courseStore';

export const MemberStore: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(getStoredProducts);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Gallery modal for a clicked product
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  useEffect(() => {
    const unsub = subscribeCourseStore(() => {
      setProducts(getStoredProducts());
    });
    return () => unsub();
  }, []);

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const filteredProducts = products.filter((p) => {
    const matchesCategory = !selectedCategory || p.category === selectedCategory;
    const matchesSearch =
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const openProductGallery = (p: Product) => {
    setActiveProduct(p);
    setSelectedPhotoIndex(0);
  };

  const handleWhatsAppOrder = (p: Product) => {
    const message = encodeURIComponent(
      `Olá! Sou aluno da Escola Mestre Abelheiro e gostaria de adquirir o produto: "${p.title}" (R$ ${p.price.toFixed(2)}).`
    );
    window.open(`https://wa.me/5511999999999?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-8 px-4 sm:px-6 md:px-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Banner */}
        <div className="relative rounded-3xl bg-gradient-to-r from-amber-950/60 via-zinc-900 to-zinc-950 p-6 sm:p-10 border border-amber-500/20 shadow-2xl overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Loja Oficial Mestre Abelheiro</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Materiais & Caixas para Meliponicultura
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Equipamentos testados e recomendados no curso: Caixas padrão INPA com madeira nobre de alta espessura térmica, ninhos-isca e atrativos concentrados para captura de enxames.
            </p>
            <div className="pt-2">
              <Link
                to="/loja"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs transition-colors shadow-md shadow-amber-500/20"
              >
                <span>Acessar E-commerce Completo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-amber-500/10 to-transparent pointer-events-none" />
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === null
                  ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                  : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
              }`}
            >
              Todos os Produtos
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-zinc-950 font-semibold shadow-md shadow-amber-500/20'
                    : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar na loja..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/40 rounded-2xl border border-zinc-800">
            <ShoppingBag className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-300 font-semibold">Nenhum produto encontrado nesta categoria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
            {filteredProducts.map((p) => {
              const gallery = p.images && p.images.length > 0 ? p.images : [p.thumbnail];
              return (
                <div
                  key={p.id}
                  className="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden hover:border-amber-500/30 transition-all flex flex-col group shadow-lg"
                >
                  {/* Image container with Gallery Click Trigger */}
                  <div
                    onClick={() => openProductGallery(p)}
                    className="relative aspect-square sm:aspect-4/3 bg-black overflow-hidden cursor-pointer"
                  >
                    <img
                      src={p.thumbnail || gallery[0]}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                      <span className="text-xs font-semibold text-amber-300">
                        Clique para ver galeria de fotos ({gallery.length})
                      </span>
                    </div>

                    {p.badge && (
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-zinc-950 shadow-md">
                        {p.badge}
                      </span>
                    )}

                    {gallery.length > 1 && (
                      <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-black/80 backdrop-blur-md text-zinc-200 border border-zinc-700">
                        📷 {gallery.length} fotos
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                        {p.category}
                      </span>
                      <h3
                        onClick={() => openProductGallery(p)}
                        className="text-base font-bold text-white group-hover:text-amber-300 transition-colors mt-1 cursor-pointer line-clamp-2"
                      >
                        {p.title}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    {/* Price and Action */}
                    <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2">
                      <div>
                        {p.originalPrice && (
                          <span className="text-[11px] text-zinc-500 line-through block">
                            R$ {p.originalPrice.toFixed(2)}
                          </span>
                        )}
                        <span className="text-lg font-extrabold text-amber-400">
                          R$ {p.price.toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openProductGallery(p)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition-all shadow-md shadow-amber-500/20 cursor-pointer active:scale-95"
                      >
                        <span>Ver Detalhes</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* PRODUCT GALLERY MODAL */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                {activeProduct.category}
              </span>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Main Photo Viewer */}
              {(() => {
                const gallery = activeProduct.images && activeProduct.images.length > 0 ? activeProduct.images : [activeProduct.thumbnail];
                const currentImg = gallery[selectedPhotoIndex] || gallery[0];

                return (
                  <div className="space-y-3">
                    <div className="relative aspect-video sm:aspect-16/10 rounded-2xl overflow-hidden bg-black border border-zinc-800">
                      <img
                        src={currentImg}
                        alt={activeProduct.title}
                        className="w-full h-full object-contain"
                      />

                      {/* Next / Prev Image arrows if multiple */}
                      {gallery.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedPhotoIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1))}
                            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-amber-500 hover:text-zinc-950 text-white transition-colors"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedPhotoIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0))}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-amber-500 hover:text-zinc-950 text-white transition-colors"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>

                    {/* Thumbnail strip */}
                    {gallery.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto py-1">
                        {gallery.map((img, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedPhotoIndex(idx)}
                            className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-none transition-all ${
                              selectedPhotoIndex === idx ? 'border-amber-400 scale-105' : 'border-zinc-800 opacity-60 hover:opacity-100'
                            }`}
                          >
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Title & Description */}
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  {activeProduct.title}
                </h2>
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-2xl font-extrabold text-amber-400">
                    R$ {activeProduct.price.toFixed(2)}
                  </span>
                  {activeProduct.originalPrice && (
                    <span className="text-sm text-zinc-500 line-through">
                      R$ {activeProduct.originalPrice.toFixed(2)}
                    </span>
                  )}
                  {activeProduct.stock > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Disponível em Estoque
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed pt-2 whitespace-pre-line">
                  {activeProduct.description}
                </p>
              </div>

              {/* Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-zinc-300">
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Padrão técnico aprovado para Meliponicultura</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-emerald-400" />
                  <span>Envio com embalagem reforçada para todo Brasil</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-zinc-400">
                  Dúvidas técnicas ou pedidos especiais? Fale direto conosco pelo WhatsApp.
                </span>
                <button
                  type="button"
                  onClick={() => handleWhatsAppOrder(activeProduct)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer active:scale-95"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Pedir pelo WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
