import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Home, Award, Search, User, Shield, Menu, X } from 'lucide-react';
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
    { label: 'Progresso', path: '/members/progress', icon: Award },
    { label: 'Pesquisa', path: '/members/search', icon: Search },
    { label: 'Perfil', path: '/members/profile', icon: User },
  ];

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans antialiased">
      {/* Top Navigation Bar — Clean 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/members"
            className="font-serif font-semibold text-lg tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            onClick={handleNavClick}
          >
            Mestre Imobiliário
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={handleNavClick}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#0F2942] font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin ? (
              <Link
                to="/admin/dashboard"
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Painel Admin</span>
              </Link>
            ) : (
              <Link
                to="/members/profile"
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-slate-700 border border-slate-300 hover:border-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Minha Conta
              </Link>
            )}

            <div className="flex md:hidden items-center gap-1">
              <Link
                to="/members/search"
                aria-label="Buscar"
                className="p-2 text-slate-600 hover:text-slate-900 rounded-lg"
              >
                <Search className="w-5 h-5" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 py-3 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={handleNavClick}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-slate-100 text-[#0F2942] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={handleNavClick}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0F2942] hover:bg-slate-50"
              >
                <Shield className="w-4 h-4" />
                <span>Painel Admin</span>
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Main Outlet */}
      <div className="flex-1 bg-slate-50/50">
        <Outlet />
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white text-slate-500 py-8 px-4 sm:px-6 md:px-8 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; {new Date().getFullYear()} Mestre Imobiliário. Todos os direitos reservados.</p>
          <div className="flex items-center gap-5 text-slate-600">
            <Link to="/members" className="hover:text-slate-900 transition-colors">
              Aulas
            </Link>
            <Link to="/members/progress" className="hover:text-slate-900 transition-colors">
              Progresso
            </Link>
            <Link to="/members/profile" className="hover:text-slate-900 transition-colors">
              Perfil
            </Link>
            {isAdmin && (
              <Link to="/admin/dashboard" className="hover:text-[#0F2942] transition-colors font-semibold text-[#0F2942]">
                Painel Admin
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
