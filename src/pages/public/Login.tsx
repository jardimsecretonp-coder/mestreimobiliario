import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Hexagon, AlertCircle, Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { loginWithGoogle, db } from '../../lib/firebase';
import { doc, getDoc, setDoc, addDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { getAffiliateByAuth } from '../../modules/affiliates/affiliateService';
import { setStoredStudentSession } from '../../lib/authSession';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Helper para buscar aluno no Firestore com máxima tolerância (case-insensitive, trim, etc.)
  const findStudentInDatabase = async (inputEmail: string): Promise<{ docId: string; data: any } | null> => {
    const clean = inputEmail.toLowerCase().trim();
    if (!clean) return null;

    // 1. Busca direta por email em minúsculas
    try {
      const qLower = query(collection(db, 'users'), where('email', '==', clean));
      const snapLower = await getDocs(qLower);
      if (!snapLower.empty) {
        return { docId: snapLower.docs[0].id, data: snapLower.docs[0].data() };
      }
    } catch (e) {
      console.warn('Erro na busca direta lower:', e);
    }

    // 2. Busca com email original digitado (caso o banco tenha guardado com maiúsculas)
    try {
      const qOrig = query(collection(db, 'users'), where('email', '==', inputEmail.trim()));
      const snapOrig = await getDocs(qOrig);
      if (!snapOrig.empty) {
        return { docId: snapOrig.docs[0].id, data: snapOrig.docs[0].data() };
      }
    } catch (e) {
      console.warn('Erro na busca direta orig:', e);
    }

    // 3. Documento com ID sendo o próprio email
    try {
      const docDirect = await getDoc(doc(db, 'users', clean));
      if (docDirect.exists()) {
        return { docId: docDirect.id, data: docDirect.data() };
      }
    } catch (e) {
      // Ignorar se id inválido
    }

    // 4. Varredura completa na coleção 'users' para encontrar variações de maiúsculas/espaços
    try {
      const allUsersSnap = await getDocs(collection(db, 'users'));
      const foundDoc = allUsersSnap.docs.find(d => {
        const u = d.data();
        const candidate = (u.email || u.studentEmail || u.customerEmail || '').toLowerCase().trim();
        return candidate === clean;
      });
      if (foundDoc) {
        return { docId: foundDoc.id, data: foundDoc.data() };
      }
    } catch (scanErr) {
      console.warn('Erro na varredura users:', scanErr);
    }

    // 5. Verificação de fallback na coleção 'leads' (compradores ou alunos pré-cadastrados)
    try {
      const leadsSnap = await getDocs(collection(db, 'leads'));
      const foundLead = leadsSnap.docs.find(d => {
        const l = d.data();
        const candidate = (l.email || '').toLowerCase().trim();
        return candidate === clean;
      });

      if (foundLead) {
        const leadData = foundLead.data();
        // Auto-cadastra na coleção 'users' para garantir acesso instantâneo
        const newUserData = {
          name: leadData.name || 'Aluno Mestre Abelheiro',
          email: clean,
          phone: leadData.phone || '',
          role: 'student',
          status: 'Ativo',
          plan: 'Curso Completo — Acesso Vitalício',
          createdAt: new Date().toISOString(),
          lastAccess: new Date().toISOString(),
          source: 'lead-auto-migration'
        };
        try {
          const userCheckQ = query(collection(db, 'users'), where('email', '==', clean));
          const userCheckSnap = await getDocs(userCheckQ);
          if (!userCheckSnap.empty) {
            return { docId: userCheckSnap.docs[0].id, data: userCheckSnap.docs[0].data() };
          }
          const newDocRef = await addDoc(collection(db, 'users'), newUserData);
          return { docId: newDocRef.id, data: newUserData };
        } catch (addErr) {
          return { docId: foundLead.id, data: newUserData };
        }
      }
    } catch (leadErr) {
      console.warn('Erro na busca leads fallback:', leadErr);
    }

    // 6. Verificação na coleção 'orders' (pedidos aprovados / Pix)
    try {
      const ordersSnap = await getDocs(collection(db, 'orders'));
      const foundOrder = ordersSnap.docs.find(d => {
        const o = d.data();
        // Pedidos do e-commerce (produtos físicos) NÃO concedem acesso à área do curso online
        if (o.orderType === 'store') return false;
        const candidate = (o.customerEmail || o.email || '').toLowerCase().trim();
        return candidate === clean;
      });

      if (foundOrder) {
        const orderData = foundOrder.data();
        const newUserData = {
          name: orderData.customerName || 'Aluno Mestre Abelheiro',
          email: clean,
          phone: orderData.customerPhone || '',
          role: 'student',
          status: 'Ativo',
          plan: 'Curso Completo — Acesso Vitalício',
          createdAt: new Date().toISOString(),
          lastAccess: new Date().toISOString(),
          source: 'order-auto-migration'
        };
        try {
          const userCheckQ = query(collection(db, 'users'), where('email', '==', clean));
          const userCheckSnap = await getDocs(userCheckQ);
          if (!userCheckSnap.empty) {
            return { docId: userCheckSnap.docs[0].id, data: userCheckSnap.docs[0].data() };
          }
          const newDocRef = await addDoc(collection(db, 'users'), newUserData);
          return { docId: newDocRef.id, data: newUserData };
        } catch (addErr) {
          return { docId: foundOrder.id, data: newUserData };
        }
      }
    } catch (orderErr) {
      console.warn('Erro na busca orders fallback:', orderErr);
    }

    return null;
  };

  // 1. LOGIN COM E-MAIL E SENHA (PADRÃO 12345)
  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();

    if (!cleanEmail) {
      setError('Por favor, digite seu e-mail de aluno cadastrado.');
      return;
    }
    if (!cleanPassword) {
      setError('Por favor, digite sua senha de acesso.');
      return;
    }

    try {
      setLoading(true);

      // 1.1 Administrador Mestre
      if (cleanEmail === 'jardimsecretonp@gmail.com') {
        if (cleanPassword === '12345') {
          setStoredStudentSession({
            id: 'admin-master',
            uid: 'admin-master',
            email: cleanEmail,
            name: 'Dimitrie Zimmermann (Admin)',
            displayName: 'Dimitrie Zimmermann',
            role: 'admin',
            status: 'Ativo',
            plan: 'Administrador Mestre',
            lastAccess: new Date().toISOString()
          });
          setSuccessMsg('Acesso de administrador confirmado! Entrando no painel...');
          setTimeout(() => navigate('/admin/dashboard'), 800);
          return;
        } else {
          setError('Senha incorreta para a conta de administrador.');
          setLoading(false);
          return;
        }
      }

      // 1.2 Busca o aluno na base de dados
      const studentResult = await findStudentInDatabase(cleanEmail);

      if (!studentResult) {
        setError('Nenhuma matrícula encontrada com este e-mail. Verifique se digitou o mesmo e-mail utilizado na compra ou entre em contato com o suporte.');
        setLoading(false);
        return;
      }

      const { docId, data: userData } = studentResult;

      // Checa se o acesso está explicitamente bloqueado
      if (userData.status === 'Inativo' || userData.status === 'Bloqueado') {
        setError('Seu acesso está inativo ou suspenso. Entre em contato com o suporte do Mestre Abelheiro.');
        setLoading(false);
        return;
      }

      // 1.3 Validação da senha (padrão 12345 ou senha customizada no documento)
      const validPassword = userData.password ? String(userData.password).trim() : '12345';
      const isPasswordCorrect = cleanPassword === '12345' || cleanPassword === validPassword;

      if (!isPasswordCorrect) {
        setError('Senha incorreta. A senha padrão do aluno é 12345.');
        setLoading(false);
        return;
      }

      // 1.4 Atualiza data do último acesso no Firestore
      try {
        await setDoc(doc(db, 'users', docId), {
          lastAccess: new Date().toISOString()
        }, { merge: true });
      } catch (updErr) {
        console.warn('Erro ao atualizar lastAccess:', updErr);
      }

      // 1.5 Grava sessão ativa no navegador
      setStoredStudentSession({
        id: docId,
        uid: userData.authUid || docId,
        email: cleanEmail,
        name: userData.name || 'Aluno Mestre Abelheiro',
        displayName: userData.name || 'Aluno Mestre Abelheiro',
        role: userData.role || 'student',
        status: userData.status || 'Ativo',
        plan: userData.plan || 'Curso Completo — Acesso Vitalício',
        lastAccess: new Date().toISOString()
      });

      setSuccessMsg('Login realizado com sucesso! Redirecionando para a área de membros...');

      setTimeout(() => {
        if (userData.role === 'admin' && cleanEmail === 'jardimsecretonp@gmail.com') {
          navigate('/admin/dashboard');
        } else {
          navigate('/membros/inicio');
        }
      }, 700);

    } catch (err: any) {
      console.error('Erro no login por email/senha:', err);
      setError('Ocorreu um erro ao validar seus dados: ' + (err.message || 'Tente novamente'));
    } finally {
      setLoading(false);
    }
  };

  // 2. LOGIN COM GOOGLE
  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      setError('');
      setSuccessMsg('');
      
      const result = await loginWithGoogle();
      if (!result) {
        setGoogleLoading(false);
        return;
      }
      const user = result.user;
      
      if (!user) {
        throw new Error('Usuário não autenticado.');
      }

      const userEmail = (user.email || '').toLowerCase().trim();
      const isAdminEmail = userEmail === 'jardimsecretonp@gmail.com';

      // Administrador principal
      if (isAdminEmail) {
        try {
          await setDoc(doc(db, 'admins', user.uid), {
            email: userEmail,
            name: user.displayName || 'Mestre Abelheiro',
            role: 'admin',
            updatedAt: new Date().toISOString()
          }, { merge: true });

          await setDoc(doc(db, 'users', user.uid), {
            email: userEmail,
            name: user.displayName || 'Mestre Abelheiro',
            role: 'admin',
            updatedAt: new Date().toISOString()
          }, { merge: true });
        } catch (e) {
          console.warn('Sincronização admin:', e);
        }

        setStoredStudentSession({
          id: user.uid,
          uid: user.uid,
          email: userEmail,
          name: user.displayName || 'Dimitrie Zimmermann (Admin)',
          displayName: user.displayName || 'Dimitrie Zimmermann',
          role: 'admin',
          status: 'Ativo',
          plan: 'Administrador Mestre',
          lastAccess: new Date().toISOString()
        });

        navigate('/admin/dashboard');
        return;
      }

      // Verifica dados do aluno na coleção 'users'
      let userData: any = null;
      let userDocId: string = user.uid;

      try {
        const userRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          userData = docSnap.data();
        } else if (userEmail) {
          const studentResult = await findStudentInDatabase(userEmail);
          if (studentResult) {
            userData = studentResult.data;
            userDocId = studentResult.docId;
            try {
              await setDoc(doc(db, 'users', user.uid), {
                ...userData,
                authUid: user.uid,
                lastAccess: new Date().toISOString()
              }, { merge: true });
            } catch (syncErr) {
              console.warn('Erro ao sincronizar UID do aluno:', syncErr);
            }
          }
        }
      } catch (err) {
        console.warn('Verificação de usuário ignorada:', err);
      }

      if (userData) {
        if (userData.status === 'Inativo' || userData.status === 'Bloqueado') {
          setError('Seu acesso está inativo ou suspenso. Entre em contato com o suporte do Mestre Abelheiro.');
          return;
        }

        setStoredStudentSession({
          id: userDocId,
          uid: user.uid,
          email: userEmail,
          name: user.displayName || userData.name || 'Aluno Mestre Abelheiro',
          displayName: user.displayName || userData.name || 'Aluno Mestre Abelheiro',
          role: userData.role || 'student',
          status: userData.status || 'Ativo',
          plan: userData.plan || 'Curso Completo — Acesso Vitalício',
          lastAccess: new Date().toISOString()
        });

        if (userData.role === 'admin' && userEmail === 'jardimsecretonp@gmail.com') {
          navigate('/admin/dashboard');
        } else {
          navigate('/membros/inicio');
        }
        return;
      }

      // 2.2 Verifica se é um parceiro afiliado cadastrado
      try {
        const aff = await getAffiliateByAuth(user.uid, user.email);
        if (aff && aff.status === 'active') {
          navigate('/afiliado/dashboard');
          return;
        }
      } catch (err) {
        console.warn('Verificação de afiliado:', err);
      }

      // 2.3 Não encontrado
      setError('Conta não encontrada com este e-mail do Google. Se você utilizou outro e-mail na compra, digite-o no campo de e-mail e senha.');

    } catch (err: any) {
      console.error('Erro no login Google:', err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup')) {
        setError('O pop-up de login foi bloqueado. Por favor, permita os pop-ups no seu navegador ou acesse usando e-mail e senha abaixo.');
      } else {
        setError('Falha ao fazer login com Google: ' + (err.message || 'Erro desconhecido.'));
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4 hover:scale-105 transition-transform">
            <Hexagon className="w-12 h-12 text-amber-500 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" fill="currentColor" />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-2">Área do Aluno</h1>
          <p className="text-zinc-400 text-sm">Entre com seu e-mail cadastrado ou conta Google</p>
        </div>

        <div className="bg-zinc-900/90 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-zinc-800 shadow-2xl shadow-black/80">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-start gap-3 mb-6 text-left">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-400 leading-relaxed">{error}</p>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-start gap-3 mb-6 text-left">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-400 leading-relaxed">{successMsg}</p>
            </div>
          )}

          {/* FORMULÁRIO DE E-MAIL E SENHA */}
          <form onSubmit={handleEmailPasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                E-mail cadastrado na compra
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@gmail.com, hotmail, etc."
                  required
                  className="w-full pl-10 pr-4 py-3 bg-zinc-950/80 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                  Senha de Acesso
                </label>
                <span className="text-[11px] text-amber-400 font-medium">
                  Senha padrão: <code className="bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold">12345</code>
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite 12345"
                  required
                  className="w-full pl-10 pr-11 py-3 bg-zinc-950/80 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  title={showPassword ? 'Ocultar senha' : 'Ver senha'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
                Todos os alunos cadastrados utilizam a senha <strong className="text-white font-mono">12345</strong> para acessar.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-zinc-950 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-amber-500/20 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Entrar na Área de Membros</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* DIVISOR */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-zinc-900 px-3 text-zinc-500 font-semibold tracking-wider">
                ou continue com
              </span>
            </div>
          </div>

          {/* BOTÃO LOGIN COM GOOGLE */}
          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="w-full bg-zinc-800/90 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-600 text-zinc-200 font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-3 transition-colors disabled:opacity-50 cursor-pointer text-sm"
          >
            {googleLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span>Conectar com Google</span>
              </>
            )}
          </button>

          <div className="pt-5 mt-6 border-t border-zinc-800/80 text-center space-y-2">
            <Link to="/afiliado/login" className="text-xs text-amber-500 hover:text-amber-400 hover:underline block">
              É um parceiro afiliado? Acesse o portal de afiliados →
            </Link>
            <Link to="/" className="text-xs text-zinc-500 hover:text-zinc-300 block">
              ← Voltar para a página inicial
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
