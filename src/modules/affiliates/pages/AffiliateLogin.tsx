import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Hexagon, LogIn, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { loginWithGoogle, auth } from '../../../lib/firebase';
import { useAffiliateAuth } from '../hooks/useAffiliateAuth';

export default function AffiliateLogin() {
  const navigate = useNavigate();
  const { user, isAffiliate, isAdmin, isLoading } = useAffiliateAuth();
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already authenticated and active, send straight to dashboard
  useEffect(() => {
    if (!isLoading && user && (isAffiliate || isAdmin)) {
      navigate('/afiliado/dashboard', { replace: true });
    }
  }, [isLoading, user, isAffiliate, isAdmin, navigate]);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoginLoading(true);
    try {
      await loginWithGoogle();
      // useAffiliateAuth will trigger redirection
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-blocked' || err.message?.includes('popup')) {
        setError('O pop-up de login foi bloqueado. Por favor, permita pop-ups neste site.');
      } else {
        setError('Falha ao autenticar com Google: ' + (err.message || 'Tente novamente.'));
      }
      setLoginLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 font-sans text-zinc-100 relative overflow-hidden">
      {/* Background Decorative Rings */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo and Brand */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3 hover:opacity-90 transition-opacity">
            <Hexagon className="w-10 h-10 text-amber-500" fill="currentColor" />
            <span className="text-xl font-bold tracking-wider text-white">MESTRE ALTO PADRÃO</span>
          </Link>
          <div className="inline-block bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider mb-2">
            Programa de Afiliados
          </div>
          <h1 className="text-2xl font-bold text-white">Acesse o seu Painel</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Entre com a sua conta Google para gerenciar seus links e indicações.
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl space-y-6">
          {error && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleGoogleLogin}
              disabled={loginLoading}
              className="w-full bg-white hover:bg-zinc-100 text-zinc-900 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 transition-colors shadow-lg shadow-white/5 disabled:opacity-60 cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{loginLoading ? 'Conectando...' : 'Entrar com Conta Google'}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-zinc-800 text-center space-y-3">
            <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Acesso seguro verificado pelo Google</span>
            </div>

            <p className="text-xs text-zinc-400">
              Ainda não é um afiliado parceiro?{' '}
              <a
                href="https://wa.me/5554999999999?text=Ol%C3%A1%2C%20gostaria%20de%20me%20tornar%20um%20afiliado%20do%20Mestre%20Alto%20Padr%C3%A3o"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline font-medium"
              >
                Solicite seu cadastro
              </a>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
            ← Voltar para o site do Mestre Alto Padrão
          </Link>
        </div>
      </div>
    </div>
  );
}
