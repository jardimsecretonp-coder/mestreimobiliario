import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, BookOpen, Layers, PlaySquare, Leaf, Settings, 
  MessageSquare, LogOut, Hexagon, MonitorPlay, ShoppingBag, ListChecks, 
  ExternalLink, UserCheck, Image as ImageIcon, Type, Package, Menu, X, ChevronRight, Printer, Tag 
} from 'lucide-react';
import { auth, loginWithGoogle, logout } from '../../lib/firebase';
import { User } from 'firebase/auth';
import { getStoredStudentSession, clearStoredStudentSession } from '../../lib/authSession';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u: any) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogin = async () => {
    setLoginError('');
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user' || err.message.includes('popup')) {
        setLoginError('O pop-up de login foi bloqueado. Por favor, abra o aplicativo em uma nova aba ou permita os pop-ups no seu navegador.');
      } else {
        setLoginError('Falha ao fazer login: ' + err.message);
      }
    }
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: ListChecks, label: 'Leads (Pré-lançamento)', path: '/admin/leads' },
    { icon: UserCheck, label: 'Afiliados', path: '/admin/afiliados' },
    { icon: Type, label: 'Editar Textos', path: '/admin/textos' },
    { icon: Users, label: 'Alunos', path: '/admin/alunos' },
    { icon: BookOpen, label: 'Cursos', path: '/admin/cursos' },
    { icon: Layers, label: 'Módulos e Aulas', path: '/admin/modulos' },
    { icon: PlaySquare, label: 'Aulas & Upload de Vídeos', path: '/admin/aulas' },
    { icon: MonitorPlay, label: 'Landing Page', path: '/admin/landing-page' },
    { icon: MessageSquare, label: 'Depoimentos', path: '/admin/depoimentos' },
    { icon: Settings, label: 'Configurações', path: '/admin/configuracoes' },
  ];

  if (loading) {
    return <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-sans">Carregando...</div>;
  }

  const storedSession = getStoredStudentSession();
  const effectiveEmail = (user?.email || storedSession?.email)?.toLowerCase().trim();
  const isMasterAdmin = effectiveEmail === 'jardimsecretonp@gmail.com';
  const hasUser = !!user || (!!storedSession && !!storedSession.email);

  if (!hasUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-xs text-center max-w-md w-full">
          <p className="font-serif text-xl font-semibold text-slate-900 mb-2">Mestre Imobiliário</p>
          <h1 className="text-lg font-semibold mb-2 text-slate-900">Painel Administrativo</h1>
          <p className="text-slate-600 mb-8 text-sm">Faça login com a conta de administrador para gerenciar o conteúdo e os alunos.</p>

          {loginError && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-200 text-left">
              {loginError}
            </div>
          )}

          <button
            type="button"
            onClick={handleLogin}
            className="w-full bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold py-3 rounded-lg transition-colors cursor-pointer text-sm"
          >
            Entrar com Google
          </button>
        </div>
      </div>
    );
  }

  if (!isMasterAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-xs text-center max-w-md w-full">
          <h1 className="text-2xl font-serif font-semibold mb-2 text-slate-900">Acesso restrito</h1>
          <p className="text-slate-600 mb-4 text-sm leading-relaxed">
            Esta área é de uso exclusivo do administrador do <strong>Mestre Imobiliário</strong> (<code className="text-[#0F2942] font-mono">jardimsecretonp@gmail.com</code>).
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-6 text-xs text-slate-600">
            Conectado como: <strong className="text-slate-900 block font-mono mt-0.5">{effectiveEmail || user?.email || 'Aluno'}</strong>
          </div>

          <div className="space-y-3">
            <Link
              to="/membros/inicio"
              className="w-full bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
            >
              Ir para Área de Membros
            </Link>

            <button
              type="button"
              onClick={async () => {
                await logout();
                setUser(null);
              }}
              className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium py-2.5 px-4 rounded-lg transition-colors text-xs cursor-pointer"
            >
              Conectar com outra conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans text-slate-900">
      {/* Mobile Sticky Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white text-slate-900 h-16 px-4 flex items-center justify-between border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Abrir menu lateral"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/admin/dashboard" className="font-serif font-semibold text-base tracking-tight text-slate-900 whitespace-nowrap">
            Mestre Imobiliário
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/membros/inicio"
            target="_blank"
            className="p-2 text-slate-500 hover:text-[#0F2942] hover:bg-slate-100 rounded-lg transition-colors"
            title="Ver como Aluno"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user?.displayName || 'Admin'} className="w-8 h-8 rounded-full border border-slate-200" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#0F2942] flex items-center justify-center text-white font-semibold text-xs">
              {(user?.email || storedSession?.email || 'A').charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Off-Canvas Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] transition-opacity lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Off-Canvas Drawer */}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white border-r border-slate-200 shadow-xl flex flex-col transform transition-transform duration-200 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Menu administrativo mobile"
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white">
          <span className="font-serif font-semibold text-base text-slate-900">Mestre Imobiliário</span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Fechar menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-xs font-medium text-slate-400 pt-4 pb-1 px-4">
          Gestão
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                  isActive
                    ? 'bg-[#0F2942]/8 text-[#0F2942] font-semibold'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-4 h-4 ${isActive ? 'text-[#0F2942]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className={`w-4 h-4 ${isActive ? 'text-[#0F2942]' : 'text-slate-300'}`} />
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 bg-slate-50 flex flex-col gap-1.5">
          <Link
            to="/membros/inicio"
            target="_blank"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-lg text-[#0F2942] hover:bg-slate-200/60 text-xs font-semibold transition-colors"
          >
            <div className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4" />
              <span>Visão do Aluno</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={async () => {
              setMobileMenuOpen(false);
              await logout();
              clearStoredStudentSession();
              setUser(null);
              navigate('/login');
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer w-full text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Desktop Sidebar (Permanent on lg screens) */}
      <aside className="hidden lg:flex lg:w-64 border-r border-slate-200 bg-white p-6 fixed inset-y-0 left-0 z-20 flex-col overflow-y-auto">
        <Link to="/admin/dashboard" className="mb-8 block">
          <span className="font-serif text-lg font-semibold tracking-tight text-slate-900">Mestre Imobiliário</span>
          <span className="block text-xs text-slate-500 mt-0.5">Administração</span>
        </Link>

        <div className="text-xs font-medium text-slate-400 mb-3 px-2">Gestão</div>
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                  isActive
                    ? 'bg-[#0F2942]/8 text-[#0F2942] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <item.icon className={`w-4 h-4 ${isActive ? 'text-[#0F2942]' : 'text-slate-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-1.5 pt-6 border-t border-slate-200">
          <Link
            to="/membros/inicio"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-[#0F2942] hover:bg-slate-100 text-sm font-medium transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Visão do Aluno
          </Link>

          <button
            type="button"
            onClick={async () => {
              await logout();
              clearStoredStudentSession();
              setUser(null);
              navigate('/login');
            }}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 text-sm font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair do Painel
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 min-h-screen bg-slate-50/60 flex flex-col min-w-0 w-full overflow-x-hidden">
        {/* Desktop Header */}
        <header className="hidden lg:flex bg-white border-b border-slate-200 h-16 px-8 items-center justify-between sticky top-0 z-10">
          <h2 className="font-medium text-slate-600 text-sm">Painel Administrativo</h2>
          <div className="flex items-center gap-3">
            {user?.photoURL ? (
              <img src={user.photoURL} alt={user?.displayName || 'Admin'} className="w-8 h-8 rounded-full border border-slate-200" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#0F2942] flex items-center justify-center text-white font-semibold text-xs">
                {(user?.email || storedSession?.email || 'A').charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-sm font-medium text-slate-800">{user?.displayName || storedSession?.name || effectiveEmail}</span>
          </div>
        </header>

        {/* Content Wrapper */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1 w-full max-w-full overflow-x-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
