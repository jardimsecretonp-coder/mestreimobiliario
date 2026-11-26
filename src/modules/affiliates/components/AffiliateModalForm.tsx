import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, AlertCircle, Loader2 } from 'lucide-react';
import { Affiliate } from '../types';
import { saveAffiliate, slugifyAffiliateCode } from '../affiliateService';

interface AffiliateModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  affiliateToEdit?: Affiliate | null;
  onSuccess: () => void;
}

export function AffiliateModalForm({ isOpen, onClose, affiliateToEdit, onSuccess }: AffiliateModalFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (affiliateToEdit) {
      setName(affiliateToEdit.name || '');
      setEmail(affiliateToEdit.email || '');
      setCode(affiliateToEdit.code || '');
      setStatus(affiliateToEdit.status || 'active');
      setPhone(affiliateToEdit.phone || '');
      setNotes(affiliateToEdit.notes || '');
    } else {
      setName('');
      setEmail('');
      setCode('');
      setStatus('active');
      setPhone('');
      setNotes('');
    }
    setError(null);
  }, [affiliateToEdit, isOpen]);

  if (!isOpen) return null;

  // Auto-generate code slug when typing name if code hasn't been manually set
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!affiliateToEdit && (!code || code === slugifyAffiliateCode(name))) {
      setCode(slugifyAffiliateCode(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const cleanCode = slugifyAffiliateCode(code);
      if (!cleanCode) {
        throw new Error('Informe um código de identificador válido para o afiliado.');
      }

      await saveAffiliate({
        id: affiliateToEdit?.id,
        name,
        email,
        code: cleanCode,
        status,
        phone,
        notes,
        userId: affiliateToEdit?.userId
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao salvar afiliado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-zinc-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900">
                {affiliateToEdit ? 'Editar Afiliado' : 'Novo Afiliado'}
              </h2>
              <p className="text-xs text-zinc-500">
                Cadastre ou altere as informações de indicação do afiliado.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-700 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={handleNameChange}
              placeholder="Ex: João da Silva"
              className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
              E-mail do Afiliado (Conta Google) *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ex: joao.silva@gmail.com"
              className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
            <span className="text-[11px] text-zinc-500 mt-1 block">
              O afiliado usará este e-mail para fazer login pelo Google e ver seu próprio painel.
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
              Código Único do Link *
            </label>
            <div className="flex items-center">
              <span className="bg-zinc-100 border border-r-0 border-zinc-300 px-3 py-2.5 text-xs text-zinc-500 rounded-l-xl font-mono">
                ?ref=
              </span>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(slugifyAffiliateCode(e.target.value))}
                placeholder="joao-silva"
                className="w-full border border-zinc-300 rounded-r-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>
            <span className="text-[11px] text-zinc-500 mt-1 block">
              Apenas letras minúsculas, números e traços. Exemplo: <code>joao-silva</code>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                className="w-full border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
              >
                <option value="active">🟢 Ativo</option>
                <option value="inactive">🔴 Inativo (Pausado)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                WhatsApp (Opcional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(00) 00000-0000"
                className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
              Observações Internas (Opcional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Canal no YouTube de meliponicultura, parceria iniciada em out/2026..."
              className="w-full border border-zinc-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-300 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-6 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-2 shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Salvar Afiliado</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
