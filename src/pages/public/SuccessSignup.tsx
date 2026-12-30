import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { loginWithGoogle, db } from '../../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

export default function SuccessSignup() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const purchaseTracked = useRef(false);
  
  const paymentId = searchParams.get('payment_id') || searchParams.get('id') || searchParams.get('asaas_id') || (searchParams.get('provider') === 'asaas' ? 'asaas_checkout' : null);

  const registeredEmail = searchParams.get('email');

  useEffect(() => {
    // If no payment ID or provider confirmation, return to home
    if (!paymentId) {
      navigate('/');
    } else if (!purchaseTracked.current) {
      purchaseTracked.current = true;
      /* trackPurchase removed */
    }
  }, [paymentId, navigate]);

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await loginWithGoogle();
      if (!result) {
        setLoading(false);
        return;
      }
      const user = result.user;
      
      // Save user to Firestore and mark them as student with active access
      const userRef = doc(db, 'users', user.uid);
      
      await setDoc(userRef, {
        name: user.displayName || 'Aluno Mestre Imobiliário',
        email: (user.email || registeredEmail || '').toLowerCase().trim(),
        role: 'student',
        status: 'Ativo',
        plan: 'Curso Completo — Acesso Vitalício',
        paymentId: paymentId,
        lastAccess: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // Force token refresh so rules apply
      await user.getIdToken(true);

      // Redirect to members area
      navigate('/membros/inicio');
      
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup')) {
        setError('O pop-up de login foi bloqueado. Por favor, abra o aplicativo em uma nova aba ou permita os pop-ups no seu navegador.');
      } else {
        setError('Ocorreu um erro ao vincular sua conta: ' + (err.message || 'Erro desconhecido'));
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white border border-slate-200 p-8 rounded-2xl max-w-md w-full shadow-xs">
        <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-7 h-7 text-emerald-700" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-900 mb-3">
          Matrícula confirmada
        </h1>
        <p className="text-slate-600 mb-6 text-sm leading-relaxed">
          Sua inscrição no <strong className="text-slate-900">Mestre Imobiliário</strong> foi aprovada. Conecte sua conta Google abaixo para entrar na área de membros:
        </p>

        {registeredEmail && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 mb-6 text-xs text-slate-600 flex items-center justify-center gap-2">
            <span>E-mail da matrícula:</span>
            <strong className="text-slate-900 font-mono">{registeredEmail}</strong>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-3 mb-6 text-left">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={loading}
          className="w-full bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-3 transition-colors disabled:opacity-50 text-sm cursor-pointer"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <svg className="w-4 h-4 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span>Acessar com Google</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
