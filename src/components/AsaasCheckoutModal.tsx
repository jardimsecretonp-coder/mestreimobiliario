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
          description: customTitle || 'Curso Mestre Alto Padrão Completo — Acesso Vitalício'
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
            name: customTitle || 'Curso Mestre Alto Padrão Completo',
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
          description: customTitle || 'Curso Mestre Alto Padrão Completo — Acesso Vitalício',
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
            name: customTitle || 'Curso Mestre Alto Padrão Completo',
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
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white border-t sm:border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden z-10 flex flex-col max-h-[94dvh]">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-slate-200 shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0F2942] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-slate-900 font-semibold text-sm sm:text-base truncate">Matrícula segura</h3>
              <p className="text-slate-500 text-xs truncate">Pagamento criptografado via Asaas</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de matrícula"
            className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5">
          {isPaymentConfirmed ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-slate-900 font-serif font-semibold text-xl">Pagamento confirmado</h4>
              <p className="text-slate-600 text-sm max-w-xs mx-auto leading-relaxed">
                Seu acesso ao <strong className="text-slate-900">Mestre Alto Padrão</strong> foi liberado. Redirecionando para a área do aluno...
              </p>
              <div className="pt-2">
                <Loader2 className="w-5 h-5 animate-spin text-[#0F2942] mx-auto" />
              </div>
            </div>
          ) : pixData ? (
            <div className="space-y-4 text-center">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-left">
                <div>
                  <p className="text-xs text-[#0F2942] font-semibold">Código PIX gerado</p>
                  <p className="text-slate-900 font-medium text-sm">Escaneie o QR Code ou copie a chave</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-mono tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>30 min</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 w-48 h-48 mx-auto flex items-center justify-center">
                <img
                  src={`data:image/png;base64,${pixData.encodedImage}`}
                  alt="QR Code PIX"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs text-slate-600">Ou copie o código PIX Copia e Cola:</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={pixData.payload}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs text-slate-700 font-mono select-all focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyPix}
                    className="bg-[#0F2942] hover:bg-[#173B5E] text-white font-medium px-4 py-2.5 rounded-lg text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    {isCopied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                    <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center gap-2 text-xs text-slate-600">
                <Loader2 className="w-4 h-4 animate-spin text-[#0F2942]" />
                <span>Aguardando confirmação automática do pagamento...</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-slate-900 font-semibold text-sm sm:text-base leading-snug">
                    {customTitle || 'Mestre Alto Padrão — Curso Completo'}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">Acesso completo · 9 módulos · Certificado</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-slate-900 font-semibold text-base sm:text-lg font-mono tabular-nums">{finalPriceDisplay}</span>
                  <p className="text-[11px] text-slate-500 tabular-nums">{installmentsDisplay}</p>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setPaymentTab('pix')}
                  className={`min-h-[42px] py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentTab === 'pix'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">PIX à vista</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentTab('card')}
                  className={`min-h-[42px] py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentTab === 'card'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">Cartão (12x)</span>
                </button>
              </div>

              <form
                onSubmit={
                  paymentTab === 'pix'
                    ? handleGeneratePix
                    : (e) => {
                        e.preventDefault();
                        handleProceedToAsaasLink();
                      }
                }
                className="space-y-3.5"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Seu nome completo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      E-mail para acesso
                    </label>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      WhatsApp / Telefone
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    CPF (para emissão da fatura)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="000.000.000-00"
                    maxLength={14}
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
                  />
                </div>

                {paymentTab === 'pix' ? (
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[48px] bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 text-sm cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Gerando código PIX...</span>
                        </>
                      ) : (
                        <>
                          <QrCode className="w-4 h-4 shrink-0" />
                          <span>Gerar PIX de {finalPriceDisplay}</span>
                        </>
                      )}
                    </button>
                    <p className="text-xs text-center text-slate-500 mt-2.5">
                      Liberação automática logo após a compensação do PIX.
                    </p>
                  </div>
                ) : (
                  <div className="pt-2 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleProceedToAsaasLink}
                      disabled={loading}
                      className="w-full min-h-[48px] bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 text-sm cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Abrindo checkout...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4 shrink-0" />
                          <span>Pagar no cartão (até 12x)</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </>
                      )}
                    </button>
                    <p className="text-xs text-center text-slate-500">
                      Você será direcionado ao ambiente oficial de pagamento Asaas.
                    </p>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>

        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#0F2942]" />
            <span>Processado via Asaas</span>
          </div>
          <span>LGPD · Acesso imediato</span>
        </div>
      </div>
    </div>
  );
}
