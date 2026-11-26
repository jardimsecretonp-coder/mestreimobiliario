import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Home, Award, Search, User, Shield, LogOut, Menu, X } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { getStoredStudentSession, subscribeStudentSession } from '../../lib/authSession';

export const MemberLayout: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(auth.currentUser || getStoredStudentSession());

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((u: any) => {
      setCurrentUser(u || getStoredStudentSession());
    });
    const unsubSession = subscribeStudentSession(() => {
      setCurrentUser(auth.currentUser || getStoredStudentSession());
    });
    return () => {
      unsubAuth();
      unsubSession();
    };
  }, []);

  const isAdmin = currentUser?.email?.toLowerCase().trim() === 'jardimsecretonp@gmail.com';

  const navLinks = [
    { label: 'Início', path: '/members', icon: Home },
    { label: 'Meu Progresso', path: '/members/progress', icon: Award },
    { label: 'Pesquisa', path: '/members/search', icon: Search },
    { label: 'Perfil', path: '/members/profile', icon: User },
  ];

  const handleNavClick = (label: string) => {
    setMobileMenuOpen(false);
    /* trackCustomPixelEvent removed */
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <Link
            to="/members"
            className="flex items-center gap-2.5 focus:outline-none group"
            onClick={() => handleNavClick('Logo')}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-zinc-950 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2l2.4 4.8h5.3l-4.3 3.1 1.6 5-4.5-3.3-4.5 3.3 1.6-5-4.3-3.1h5.3z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-white group-hover:text-amber-400 transition-colors">
                Mestre Abelheiro
              </span>
              <span className="text-[10px] text-amber-400/90 uppercase tracking-widest font-semibold">
                Área de Membros
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => handleNavClick(item.label)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-amber-500/10 text-amber-400 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Admin shortcut - ONLY visible to jardimsecretonp@gmail.com */}
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className="flex items-center gap-1.5 ml-3 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-400 hover:text-amber-300 bg-amber-500/10 border border-amber-500/25 hover:border-amber-500/50 transition-colors"
                title="Gerenciar Plataforma, Leads e Conteúdo"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Painel Admin</span>
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/members/search"
              aria-label="Buscar"
              className="p-2 text-zinc-400 hover:text-white rounded-lg"
            >
              <Search className="w-5 h-5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-400 hover:text-white rounded-lg focus:outline-none"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-zinc-800 bg-zinc-950/98 px-4 py-3 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => handleNavClick(item.label)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 font-semibold'
                      : 'text-zinc-300 hover:bg-zinc-900'
                  }`}
                >
                  <Icon className="w-5 h-5 text-amber-400" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Mobile Admin shortcut - ONLY visible to jardimsecretonp@gmail.com */}
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={() => handleNavClick('Painel Admin')}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-400 hover:bg-zinc-900"
              >
                <Shield className="w-5 h-5 text-amber-400" />
                <span>Painel Admin</span>
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Main Outlet */}
      <div className="flex-1">
        <Outlet />
      </div>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 text-zinc-500 py-8 px-4 sm:px-6 md:px-8 text-center text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Mestre Abelheiro — Escola de Meliponicultura. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4 text-zinc-400">
            <Link to="/members" className="hover:text-amber-400 transition-colors">
              Aulas
            </Link>
            <Link to="/members/store" className="hover:text-amber-400 transition-colors">
              Loja
            </Link>
            <Link to="/members/progress" className="hover:text-amber-400 transition-colors">
              Progresso
            </Link>
            {isAdmin && (
              <Link to="/admin/dashboard" className="hover:text-amber-400 transition-colors text-amber-500 font-semibold">
                Painel Admin
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
