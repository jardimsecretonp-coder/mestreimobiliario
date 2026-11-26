import React, { useState, useEffect } from 'react';
import { User, Mail, ShieldCheck, Award, BookOpen, LogOut } from 'lucide-react';
import { auth, logout } from '../../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { getStoredStudentSession, subscribeStudentSession, clearStoredStudentSession } from '../../lib/authSession';

export const MemberProfile: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(auth.currentUser || getStoredStudentSession());
  const navigate = useNavigate();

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

  const user = {
    name: currentUser?.displayName || currentUser?.name || 'Aluno Mestre Abelheiro',
    email: currentUser?.email || 'aluno@mestreabelheiro.com.br',
    plan: currentUser?.plan || 'Acesso Vitalício',
    joinDate: 'Outubro 2026',
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4 sm:px-6 md:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
            Minha Conta
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Perfil do Aluno
          </h1>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 mt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {user.plan}
              </span>
            </div>
          </div>

          <div className="divide-y divide-zinc-800 text-sm">
            <div className="py-3 flex items-center justify-between">
              <span className="text-zinc-400 flex items-center gap-2">
                <Mail className="w-4 h-4 text-zinc-500" />
                E-mail cadastrado:
              </span>
              <span className="text-zinc-200 font-medium">{user.email}</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-zinc-400 flex items-center gap-2">
                <Award className="w-4 h-4 text-zinc-500" />
                Membro desde:
              </span>
              <span className="text-zinc-200 font-medium">{user.joinDate}</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-zinc-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-zinc-500" />
                Status do Curso:
              </span>
              <span className="text-emerald-400 font-semibold">Acesso Completo Liberado</span>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800">
            <button
              onClick={async () => {
                await logout();
                clearStoredStudentSession();
                navigate('/');
              }}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-zinc-400" />
              <span>Sair da Minha Conta</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
