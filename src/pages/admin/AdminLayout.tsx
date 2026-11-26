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
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans text-zinc-100">
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl text-center max-w-md w-full">
          <Hexagon className="w-16 h-16 text-amber-500 mx-auto mb-6" fill="currentColor" />
          <h1 className="text-2xl font-bold mb-2 text-white">Painel do Administrador</h1>
          <p className="text-zinc-400 mb-8 text-sm">Faça login com a conta de administrador para gerenciar o Mestre Abelheiro.</p>
          
          {loginError && (
            <div className="mb-6 p-4 bg-red-500/10 text-red-400 rounded-xl text-sm border border-red-500/20 text-left">
              {loginError}
            </div>
          )}

          <button 
            onClick={handleLogin}
            className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            Entrar com Google
          </button>
        </div>
      </div>
    );
  }

  if (!isMasterAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans text-zinc-100">
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl text-center max-w-md w-full">
          <div className="w-16 h-16 bg-red-500/15 border border-red-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-400">
            <Hexagon className="w-8 h-8" fill="currentColor" />
          </div>
          <h1 className="text-2xl font-bold mb-2 text-white">Acesso Não Autorizado</h1>
          <p className="text-zinc-400 mb-4 text-sm leading-relaxed">
            Esta área é de uso exclusivo do administrador do <strong>Mestre Abelheiro</strong> (<code className="text-amber-400 font-mono">jardimsecretonp@gmail.com</code>).
          </p>
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 mb-6 text-xs text-zinc-400">
            Você está conectado como: <strong className="text-zinc-200 block font-mono mt-0.5">{effectiveEmail || user?.email || 'Aluno'}</strong>
          </div>

          <div className="space-y-3">
            <Link
              to="/membros/inicio"
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all block text-sm"
            >
              Ir para Minha Área de Membros
            </Link>

            <button 
              onClick={async () => {
                await logout();
                setUser(null);
              }}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 px-4 rounded-xl transition-all text-xs cursor-pointer"
            >
              Conectar com Outra Conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col lg:flex-row font-sans text-zinc-900">
      {/* Mobile Sticky Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-zinc-950 text-white h-16 px-4 flex items-center justify-between border-b border-zinc-800 shadow-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-1 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
            aria-label="Abrir menu lateral"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/admin/dashboard" className="flex items-center gap-2">
            <Hexagon className="w-7 h-7 text-amber-500" fill="currentColor" />
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-white leading-tight">MESTRE ABELHEIRO</span>
              <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">Painel Admin</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link 
            to="/membros/inicio"
            target="_blank"
            className="p-2 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800/80 rounded-xl transition-colors"
            title="Ver como Aluno"
          >
            <ExternalLink className="w-5 h-5" />
          </Link>
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user?.displayName || 'Admin'} className="w-8 h-8 rounded-full border border-zinc-700" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-zinc-950 font-bold text-xs shadow-sm">
              {(user?.email || storedSession?.email || 'A').charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Off-Canvas Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Off-Canvas Drawer */}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Menu administrativo mobile"
      >
        <div className="p-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-2.5">
            <Hexagon className="w-7 h-7 text-amber-500" fill="currentColor" />
            <div>
              <div className="font-bold text-sm text-zinc-900 leading-tight">MESTRE ABELHEIRO</div>
              <div className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider">Administração</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-xl transition-colors cursor-pointer"
            aria-label="Fechar menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider pt-3 pb-1 px-4">
          Navegação
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                  isActive 
                    ? 'bg-amber-100 text-amber-900 font-semibold' 
                    : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-amber-600' : 'text-zinc-400'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive ? (
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-zinc-300" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-200 bg-zinc-50 flex flex-col gap-1.5">
          <Link 
            to="/membros/inicio"
            target="_blank"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded-lg text-amber-800 hover:bg-amber-100/60 text-xs font-semibold transition-colors"
          >
            <div className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-amber-600" />
              <span>Visão do Aluno</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-amber-600" />
          </Link>

          <button 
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
      <aside className="hidden lg:flex lg:w-64 border-r border-zinc-200 bg-white p-6 fixed inset-y-0 left-0 z-20 shadow-sm flex-col overflow-y-auto">
        <Link to="/admin/dashboard" className="flex items-center gap-2 mb-10">
          <Hexagon className="w-8 h-8 text-amber-500" fill="currentColor" />
          <span className="text-xl font-bold tracking-tight text-zinc-900">ADMIN</span>
        </Link>
        
        <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 px-2">Gestão</div>
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                  isActive 
                    ? 'bg-amber-100 text-amber-800 font-semibold' 
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-amber-600' : 'text-zinc-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-2 pt-6">
          <Link 
            to="/membros/inicio"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-amber-700 hover:bg-amber-50 text-sm font-medium transition-colors"
          >
            <ExternalLink className="w-5 h-5" />
            Visão do Aluno
          </Link>

          <button 
            onClick={async () => {
              await logout();
              clearStoredStudentSession();
              setUser(null);
              navigate('/login');
            }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 text-sm font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            Sair do Painel
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 min-h-screen bg-zinc-50/50 flex flex-col min-w-0 w-full overflow-x-hidden">
        {/* Desktop Header */}
        <header className="hidden lg:flex bg-white border-b border-zinc-200 h-16 px-8 items-center justify-between sticky top-0 z-10 shadow-xs">
           <h2 className="font-semibold text-zinc-700 text-sm">Área Administrativa</h2>
           <div className="flex items-center gap-3">
             {user?.photoURL ? (
               <img src={user.photoURL} alt={user?.displayName || 'Admin'} className="w-8 h-8 rounded-full border border-zinc-200" />
             ) : (
               <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm">
                 {(user?.email || storedSession?.email || 'A').charAt(0).toUpperCase()}
               </div>
             )}
             <span className="text-sm font-medium text-zinc-800">{user?.displayName || storedSession?.name || effectiveEmail}</span>
           </div>
        </header>

        {/* Content Wrapper */}
        <div className="p-3 sm:p-5 lg:p-8 flex-1 w-full max-w-full overflow-x-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
