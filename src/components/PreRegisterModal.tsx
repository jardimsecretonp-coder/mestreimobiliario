import React, { useState } from 'react';
import { X, CheckCircle2, Send, Loader2, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { getActiveAffiliateRef } from '../modules/affiliates/affiliateTracker';

interface PreRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PreRegisterModal({ isOpen, onClose }: PreRegisterModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const activeRef = getActiveAffiliateRef();
      const cleanEmail = email.trim().toLowerCase();
      const cleanWhatsapp = whatsapp.trim();

      const leadData: any = {
        name: name.trim(),
        email: cleanEmail,
        whatsapp: cleanWhatsapp,
        source: activeRef ? `affiliate-${activeRef.code}` : 'pre-launch-landing-page',
        createdAt: serverTimestamp()
      };

      if (activeRef) {
        leadData.affiliateId = activeRef.affiliateId;
        leadData.affiliateCode = activeRef.code;
        leadData.affiliateAttributionDate = serverTimestamp();
      }

      // Check if lead already exists to prevent duplication
      const existingQ = query(collection(db, 'leads'), where('email', '==', cleanEmail));
      const existingSnap = await getDocs(existingQ);

      if (existingSnap.empty) {
        await addDoc(collection(db, 'leads'), leadData);
      } else {
        // If already registered and didn't have an affiliate attribution, update attribution
        const existingDoc = existingSnap.docs[0];
        if (activeRef && !existingDoc.data().affiliateId) {
          await updateDoc(doc(db, 'leads', existingDoc.id), {
            affiliateId: activeRef.affiliateId,
            affiliateCode: activeRef.code,
            affiliateAttributionDate: serverTimestamp()
          });
        }
      }

      /* trackLead removed */
      setStatus('success');
    } catch (error) {
      console.error("Error saving lead:", error);
      setStatus('error');
    }
  };

  const resetAndClose = () => {
    onClose();
    setTimeout(() => {
      setStatus('idle');
      setName('');
      setEmail('');
      setWhatsapp('');
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-300" 
        onClick={resetAndClose}
      />
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md relative z-10 shadow-2xl animate-in zoom-in-95 duration-300 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-6 relative">
          <button 
            onClick={resetAndClose}
            className="absolute top-4 right-4 text-zinc-950/50 hover:text-zinc-950 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-zinc-950 mb-2">Pré-lançamento!</h2>
          <p className="text-zinc-900 font-medium leading-tight">
            As vagas para o curso ainda não estão abertas. Cadastre-se na lista de espera para receber acesso antecipado e desconto exclusivo.
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {status === 'success' ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Cadastro Confirmado!</h3>
              <p className="text-zinc-400 mb-6">
                Fique de olho no seu WhatsApp. Nós avisaremos assim que as vagas forem liberadas.
              </p>
              <button
                onClick={resetAndClose}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-4 rounded-xl transition-colors"
              >
                Entendido, obrigado!
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1">Seu Nome Completo</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all placeholder:text-zinc-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1">WhatsApp (com DDD)</label>
                <input
                  required
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all placeholder:text-zinc-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1">Seu melhor E-mail</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="joao@exemplo.com"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all placeholder:text-zinc-700"
                />
              </div>

              {status === 'error' && (
                <div className="text-red-400 text-sm text-center bg-red-400/10 py-2 rounded-lg">
                  Ocorreu um erro. Tente novamente mais tarde.
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-4 shadow-lg shadow-amber-500/20"
              >
                {status === 'loading' ? (
                  <div className="w-5 h-5 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Quero entrar na Lista de Espera
                  </>
                )}
              </button>
              
              <p className="text-xs text-center text-zinc-500 mt-4">
                Seus dados estão seguros. Não enviamos spam.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
