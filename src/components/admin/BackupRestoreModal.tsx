import React, { useState } from 'react';
import { X, Download, Upload, RefreshCw, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { exportBackupJSON, importBackupJSON, resetCatalogToDefaults } from '../../services/courseStore';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged?: () => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  onDataChanged,
}) => {
  if (!isOpen) return null;

  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleDownloadBackup = () => {
    try {
      const jsonStr = exportBackupJSON();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-mestre-abelheiro-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMessage({ text: 'Backup exportado com sucesso para seu computador!', type: 'success' });
    } catch {
      setMessage({ text: 'Erro ao gerar backup.', type: 'error' });
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importBackupJSON(content);
        if (success) {
          setMessage({ text: 'Backup restaurado com sucesso! Catálogo atualizado.', type: 'success' });
          if (onDataChanged) onDataChanged();
        } else {
          setMessage({ text: 'Arquivo inválido. Verifique o formato do arquivo JSON.', type: 'error' });
        }
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    if (confirm('Deseja restaurar o catálogo padrão completo de Meliponicultura (10 aulas completas, capas e 5 módulos)?')) {
      resetCatalogToDefaults();
      setMessage({ text: 'Catálogo restaurado para a versão padrão de Meliponicultura com sucesso!', type: 'success' });
      if (onDataChanged) onDataChanged();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-white">Segurança e Backup do Conteúdo</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {message && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/80 border border-red-500/40 text-red-300'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-none" />
            ) : (
              <AlertTriangle className="w-4 h-4 flex-none" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="space-y-3 text-xs text-zinc-300">
          <p>
            Suas capas, vídeos e aulas ficam salvas permanentemente no navegador e sincronizadas com a nuvem.
          </p>

          <div className="space-y-2 pt-2">
            {/* Export */}
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Baixar Cópia de Segurança (Backup)</h4>
                  <p className="text-[11px] text-zinc-400">Salva todas as capas e links de aulas em arquivo JSON</p>
                </div>
              </div>
            </button>

            {/* Import */}
            <label className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700 text-left transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Restaurar Backup do Arquivo</h4>
                  <p className="text-[11px] text-zinc-400">Carrega suas aulas e capas a partir de um backup anterior</p>
                </div>
              </div>
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>

            {/* Reset to Meliponicultura Defaults */}
            <button
              type="button"
              onClick={handleResetDefaults}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Restaurar Catálogo Oficial Completo</h4>
                  <p className="text-[11px] text-zinc-400">Restaura os 5 módulos e 10 aulas completas de Meliponicultura</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium text-xs transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
