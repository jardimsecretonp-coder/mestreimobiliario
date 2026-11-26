import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  Copy, 
  Check, 
  CreditCard, 
  QrCode, 
  Loader2, 
  AlertCircle, 
  Clock, 
  Lock, 
  ArrowRight
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, doc, setDoc, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { getActiveAffiliateRef } from '../modules/affiliates/affiliateTracker';
import { LandingTexts } from '../lib/landingStore';

export interface AsaasCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  texts?: LandingTexts | null;
  customAmount?: number;
  customTitle?: string;
  onPaymentSuccess?: (paymentId: string) => void;
}

export function AsaasCheckoutModal({ 
  isOpen, 
  onClose, 
  texts,
  customAmount,
  customTitle,
  onPaymentSuccess
}: AsaasCheckoutModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cpf, setCpf] = useState('');
  const [paymentTab, setPaymentTab] = useState<'pix' | 'card'>('pix');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [pixData, setPixData] = useState<{
    paymentId: string;
    encodedImage: string;
    payload: string;
    value: number;
    dueDate: string;
  } | null>(null);

  const [isCopied, setIsCopied] = useState(false);
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);
  const pollTimerRef = useRef<any>(null);

  const coursePriceValue = customAmount || 297.00;
  const finalPriceValue = coursePriceValue;
  const finalPriceDisplay = texts?.priceAvista?.replace(/ou\s*/i, '') || "R$ 297,00";
  const installmentsDisplay = texts?.pricePor ? `12x de ${texts.pricePor}` : "12x de R$ 29,70";

  useEffect(() => {
    if (isOpen) {
      /* trackInitiateCheckout removed */
      setPixData(null);
      setIsPaymentConfirmed(false);
      setErrorMsg(null);
    } else {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const validateForm = () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !cpf.trim()) {
      setErrorMsg('Por favor, preencha todos os campos obrigatórios (Nome, E-mail, Telefone e CPF).');
      return false;
    }
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11) {
      setErrorMsg('CPF inválido. Digite os 11 dígitos.');
      return false;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setErrorMsg('E-mail inválido.');
      return false;
    }
    return true;
  };

  const handleGeneratePix = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!validateForm()) return;

    setLoading(true);
    try {
      const activeRef = getActiveAffiliateRef();
      const response = await fetch('/api/asaas/create-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          cpfCnpj: cpf.replace(/\D/g, ''),
          phone: phone.trim(),
          value: finalPriceValue,
          description: customTitle || 'Curso Mestre Imobiliário Completo — Acesso Vitalício'
        })
      });

      const data = await response.json();
      if (!response.ok || !data.encodedImage || !data.payload) {
        throw new Error(data.error || 'Não foi possível gerar o PIX oficial.');
      }

      setPixData({
        paymentId: data.paymentId,
        encodedImage: data.encodedImage,
        payload: data.payload,
        value: data.value || finalPriceValue,
        dueDate: data.dueDate || ''
      });

      try {
        await addDoc(collection(db, 'orders'), {
          orderType: 'course',
          paymentId: data.paymentId,
          customerName: name.trim(),
          customerEmail: email.trim().toLowerCase(),
          customerPhone: phone.trim(),
          customerCpf: cpf.replace(/\D/g, ''),
          items: [{
            productId: 'curso_completo',
            name: customTitle || 'Curso Mestre Imobiliário Completo',
            price: finalPriceValue,
            quantity: 1,
            subtotal: finalPriceValue
          }],
          billingType: 'PIX',
          status: 'PENDING',
          value: finalPriceValue,
          affiliateId: activeRef?.affiliateId || null,
          affiliateCode: activeRef?.code || null,
          createdAt: new Date().toISOString()
        });
      } catch (firestoreErr) {
        console.warn('Erro ao registrar pedido:', firestoreErr);
      }

      startStatusPolling(data.paymentId, email.trim().toLowerCase(), name.trim());
    } catch (err: any) {
      console.error('Erro ao gerar PIX:', err);
      setErrorMsg(err.message || 'Erro ao gerar PIX. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const startStatusPolling = (paymentId: string, customerEmail: string, customerName: string) => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    pollTimerRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/asaas/check-status?paymentId=${paymentId}`);
        if (!res.ok) return;
        const statusData = await res.json();
        if (statusData.isPaid) {
          clearInterval(pollTimerRef.current);
          setIsPaymentConfirmed(true);

          try {
            const orderQ = query(collection(db, 'orders'), where('paymentId', '==', paymentId));
            const orderSnap = await getDocs(orderQ);
            if (!orderSnap.empty) {
              const orderDocRef = doc(db, 'orders', orderSnap.docs[0].id);
              await updateDoc(orderDocRef, {
                status: 'RECEIVED',
                paidAt: new Date().toISOString()
              });
            }
          } catch (orderUpdateErr) {
            console.warn('Erro ao atualizar pedido:', orderUpdateErr);
          }

          /* trackPurchase removed */

          try {
            const cleanEmail = customerEmail.toLowerCase().trim();
            const userQ = query(collection(db, 'users'), where('email', '==', cleanEmail));
            const existingUserSnap = await getDocs(userQ);
            if (!existingUserSnap.empty) {
              const existingDoc = existingUserSnap.docs[0];
              await setDoc(doc(db, 'users', existingDoc.id), {
                name: customerName || existingDoc.data().name,
                status: 'Ativo',
                plan: 'Curso Completo — Acesso Vitalício',
                paymentId: paymentId,
                phone: phone.trim() || existingDoc.data().phone || null,
                source: 'asaas-pix'
              }, { merge: true });
            } else {
              await addDoc(collection(db, 'users'), {
                name: customerName,
                email: cleanEmail,
                role: 'student',
                status: 'Ativo',
                plan: 'Curso Completo — Acesso Vitalício',
                paymentId: paymentId,
                source: 'asaas-pix',
                phone: phone.trim() || null,
                createdAt: new Date().toISOString(),
                lastAccess: null,
                manual: false
              });
            }
          } catch (e) {
            console.warn('Erro ao salvar aluno:', e);
          }

          setTimeout(() => {
            window.location.href = `/cadastro-sucesso?provider=asaas&payment_id=${paymentId}&email=${encodeURIComponent(customerEmail)}&name=${encodeURIComponent(customerName)}`;
          }, 2000);
        }
      } catch (pollErr) {
        console.warn('Verificando status...', pollErr);
      }
    }, 3000);
  };

  const handleProceedToAsaasLink = async () => {
    setErrorMsg(null);
    if (!validateForm()) return;
    setLoading(true);

    try {
      const activeRef = getActiveAffiliateRef();
      const response = await fetch('/api/asaas/create-payment-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          cpfCnpj: cpf.replace(/\D/g, ''),
          phone: phone.trim(),
          value: finalPriceValue,
          description: customTitle || 'Curso Mestre Imobiliário Completo — Acesso Vitalício',
          orderType: 'course'
        })
      });

      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Não foi possível carregar o checkout.');
      }

      try {
        await addDoc(collection(db, 'orders'), {
          orderType: 'course',
          paymentId: data.id,
          customerName: name.trim(),
          customerEmail: email.trim().toLowerCase(),
          customerPhone: phone.trim(),
          customerCpf: cpf.replace(/\D/g, ''),
          items: [{
            productId: 'curso_completo',
            name: customTitle || 'Curso Mestre Imobiliário Completo',
            price: finalPriceValue,
            quantity: 1,
            subtotal: finalPriceValue
          }],
          billingType: 'CREDIT_CARD_INVOICE',
          status: 'PENDING',
          value: finalPriceValue,
          affiliateId: activeRef?.affiliateId || null,
          affiliateCode: activeRef?.code || null,
          createdAt: new Date().toISOString()
        });
      } catch (orderErr) {
        console.warn('Erro ao registrar ordem:', orderErr);
      }

      window.location.href = data.url;
    } catch (err: any) {
      console.error('Erro Asaas:', err);
      setErrorMsg(err.message || 'Erro ao abrir checkout.');
      setLoading(false);
    }
  };

  const handleCopyPix = () => {
    if (!pixData?.payload) return;
    navigator.clipboard.writeText(pixData.payload);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-900/80 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm sm:text-base">Checkout Seguro Asaas</h3>
              <p className="text-zinc-400 text-xs">Ambiente Criptografado de Pagamento</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {isPaymentConfirmed ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-white font-bold text-xl">Pagamento Aprovado com Sucesso!</h4>
              <p className="text-zinc-400 text-sm max-w-xs mx-auto">
                Seu acesso ao <strong className="text-white">Mestre Imobiliário</strong> foi liberado imediatamente. Entrando na área de membros...
              </p>
              <div className="pt-2">
                <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
              </div>
            </div>
          ) : pixData ? (
            <div className="space-y-4 text-center">
              <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl flex items-center justify-between text-left">
                <div>
                  <p className="text-xs text-cyan-300 font-medium">PIX Gerado com Sucesso</p>
                  <p className="text-white font-bold text-sm">Escaneie o QR Code ou copie a chave</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-cyan-400 bg-cyan-900/50 px-2.5 py-1 rounded-lg">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Expira em 30 min</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl w-48 h-48 mx-auto shadow-inner flex items-center justify-center">
                <img 
                  src={`data:image/png;base64,${pixData.encodedImage}`} 
                  alt="QR Code PIX" 
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs text-zinc-400">Ou copie o código PIX Copia e Cola:</p>
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={pixData.payload} 
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-300 font-mono select-all focus:outline-none"
                  />
                  <button 
                    onClick={handleCopyPix}
                    className="bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white font-medium px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-md shadow-cyan-600/30"
                  >
                    {isCopied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                    <span>{isCopied ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                <span>Aguardando confirmação automática do pagamento...</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="text-white font-bold text-sm sm:text-base">{customTitle || 'Mestre Imobiliário — Curso Completo'}</h4>
                  <p className="text-xs text-zinc-400">Acesso Vitalício + Atualizações + Certificado</p>
                </div>
                <div className="text-right">
                  <span className="text-cyan-400 font-extrabold text-lg sm:text-xl font-mono">{finalPriceDisplay}</span>
                  <p className="text-[11px] text-zinc-400">{installmentsDisplay}</p>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl flex items-center gap-2 text-xs text-red-300">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setPaymentTab('pix')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentTab === 'pix' 
                      ? 'bg-cyan-600 text-white shadow-md' 
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>PIX Instantâneo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentTab('card')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentTab === 'card' 
                      ? 'bg-cyan-600 text-white shadow-md' 
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Cartão de Crédito</span>
                </button>
              </div>

              <form onSubmit={paymentTab === 'pix' ? handleGeneratePix : (e) => { e.preventDefault(); handleProceedToAsaasLink(); }} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    Nome Completo <span className="text-cyan-400">*</span>
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Seu nome completo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      E-mail (para receber o acesso) <span className="text-cyan-400">*</span>
                    </label>
                    <input 
                      type="email" 
                      required 
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      WhatsApp / Telefone <span className="text-cyan-400">*</span>
                    </label>
                    <input 
                      type="text" 
                      required 
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    CPF (Necessário para emissão da fatura) <span className="text-cyan-400">*</span>
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="000.000.000-00"
                    maxLength={14}
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>

                {paymentTab === 'pix' ? (
                  <div className="pt-3">
                    <button 
                      type="submit"
                      disabled={loading}
                      className="w-full bg-cyan-600 hover:bg-cyan-500 active:scale-98 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-600/30 disabled:opacity-50 text-sm sm:text-base cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Gerando PIX Oficial Asaas...</span>
                        </>
                      ) : (
                        <>
                          <QrCode className="w-5 h-5" />
                          <span>Gerar PIX de {finalPriceDisplay}</span>
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-center text-zinc-500 mt-2">
                      ⚡ Aprovação instantânea em segundos pelo Banco Central.
                    </p>
                  </div>
                ) : (
                  <div className="pt-3 space-y-2">
                    <button 
                      type="button"
                      onClick={handleProceedToAsaasLink}
                      disabled={loading}
                      className="w-full bg-cyan-600 hover:bg-cyan-500 active:scale-98 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-600/30 disabled:opacity-50 text-sm sm:text-base cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Abrindo Checkout Asaas...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5" />
                          <span>Pagar no Cartão de Crédito (até 12x)</span>
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-center text-zinc-500">
                      🔒 Você será direcionado para o ambiente de pagamento oficial e criptografado da Asaas.
                    </p>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-zinc-900/60 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Processado com segurança via Asaas</span>
          </div>
          <div className="flex items-center gap-3">
            <span>Privacidade LGPD</span>
            <span>•</span>
            <span>Acesso Imediato</span>
          </div>
        </div>
      </div>
    </div>
  );
}
