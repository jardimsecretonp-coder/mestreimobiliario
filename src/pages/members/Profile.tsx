import React, { useState, useEffect } from 'react';
import { User, Mail, ShieldCheck, Award, BookOpen, LogOut } from 'lucide-react';
import { auth, logout } from '../../lib/firebase';
import { useNavigate } from 'react-router-dom';
import {
  getStoredStudentSession,
  subscribeStudentSession,
  clearStoredStudentSession,
} from '../../lib/authSession';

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
    name: currentUser?.displayName || currentUser?.name || 'Aluno Mestre Imobiliário',
    email: currentUser?.email || 'aluno@mestreimobiliario.com.br',
    plan: currentUser?.plan || 'Acesso Completo',
    joinDate: '2026',
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-[0.16em]">
            Minha Conta
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-900 mt-1">
            Perfil do aluno
          </h1>
        </div>

        <div className="p-6 sm:p-8 rounded-xl bg-white border border-slate-200 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0F2942]">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{user.name}</h2>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0F2942]" />
                <span>{user.plan}</span>
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <span className="text-slate-500 flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                E-mail cadastrado
              </span>
              <span className="text-slate-900 font-medium truncate">{user.email}</span>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <span className="text-slate-500 flex items-center gap-2">
                <Award className="w-4 h-4 text-slate-400" />
                Turma
              </span>
              <span className="text-slate-900 font-medium font-mono tabular-nums">
                {user.joinDate}
              </span>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <span className="text-slate-500 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-400" />
                Status do acesso
              </span>
              <span className="text-emerald-700 font-semibold">Liberado</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={async () => {
                await logout();
                clearStoredStudentSession();
                navigate('/');
              }}
              className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span>Sair da minha conta</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
