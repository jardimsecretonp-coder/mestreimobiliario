import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { loginWithGoogle, db, auth } from '../../lib/firebase';
import { setStoredStudentSession } from '../../lib/authSession';
import { doc, setDoc, getDoc } from 'firebase/firestore';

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
        name: user.displayName || 'Aluno Mestre Abelheiro',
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
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-500">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
        </div>
        
        <h1 className="text-3xl font-serif font-bold text-white mb-3">Pagamento Aprovado!</h1>
        <p className="text-zinc-400 mb-6 text-sm leading-relaxed">
          Sua inscrição no <strong>Curso Mestre Abelheiro</strong> foi confirmada. Para entrar na sua área de membros, conecte sua conta Google abaixo:
        </p>

        {registeredEmail && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5 mb-6 text-xs text-amber-300 flex items-center justify-center gap-2">
            <span>Matrícula vinculada ao e-mail:</span>
            <strong className="text-white font-mono">{registeredEmail}</strong>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-lg flex items-start gap-3 mb-6 text-left">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <button 
          onClick={handleGoogleSignup}
          disabled={loading}
          className="w-full bg-white hover:bg-zinc-100 text-zinc-900 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-3 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Criar Conta com Google
            </>
          )}
        </button>
      </div>
    </div>
  );
}
