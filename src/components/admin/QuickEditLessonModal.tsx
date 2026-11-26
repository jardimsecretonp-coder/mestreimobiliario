import React, { useState, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Video, CheckCircle2, ShoppingBag } from 'lucide-react';
import { Lesson, Module, saveStoredLesson, getLessonThumbnail } from '../../services/courseStore';
import { uploadLessonMedia } from '../../lib/uploadService';
import { formatVideoEmbedUrl } from '../../utils/videoHelper';
import { VideoUploadField } from './VideoUploadField';

interface QuickEditLessonModalProps {
  lesson?: Lesson | null;
  modules: Module[];
  defaultModuleId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (savedLesson: Lesson) => void;
}

export const QuickEditLessonModal: React.FC<QuickEditLessonModalProps> = ({
  lesson,
  modules,
  defaultModuleId,
  isOpen,
  onClose,
  onSaved,
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState(lesson?.title || '');
  const [moduleId, setModuleId] = useState(lesson?.moduleId || defaultModuleId || modules[0]?.id || 'mod-1');
  const [description, setDescription] = useState(lesson?.description || '');
  
  // Independent image states
  const [lessonThumbnailUrl, setLessonThumbnailUrl] = useState(
    lesson?.lessonThumbnailUrl || lesson?.thumbnail || ''
  );
  const [salesCoverUrl, setSalesCoverUrl] = useState(
    lesson?.salesCoverUrl || ''
  );

  const [videoUrl, setVideoUrl] = useState(lesson?.videoUrl || '');
  const [durationMinutes, setDurationMinutes] = useState(lesson?.durationMinutes || 20);
  const [order, setOrder] = useState(lesson?.order || 1);
  const [isUploadingThumbnail, setIsUploadingThumbnail] = useState(false);
  const [isUploadingSalesCover, setIsUploadingSalesCover] = useState(false);
  const [successNotice, setSuccessNotice] = useState(false);

  const thumbInputRef = useRef<HTMLInputElement>(null);
  const salesInputRef = useRef<HTMLInputElement>(null);

  const handleThumbnailFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingThumbnail(true);
      const url = await uploadLessonMedia(file, 'thumbnails');
      setLessonThumbnailUrl(url);
    } catch (err: any) {
      alert(err.message || 'Não foi possível carregar a imagem da thumbnail.');
    } finally {
      setIsUploadingThumbnail(false);
    }
  };

  const handleSalesCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingSalesCover(true);
      const url = await uploadLessonMedia(file, 'covers');
      setSalesCoverUrl(url);
    } catch (err: any) {
      alert(err.message || 'Não foi possível carregar a imagem da capa comercial.');
    } finally {
      setIsUploadingSalesCover(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !moduleId) return;

    const mod = modules.find((m) => m.id === moduleId);

    // Format video url if it is YouTube or Vimeo
    const parsedVideo = formatVideoEmbedUrl(videoUrl.trim());
    const finalVideoUrl = parsedVideo.embedUrl || videoUrl.trim() || lesson?.videoUrl || '/curso.mp4';

    // Preserve existing thumbnail if user didn't enter a new one
    const finalThumbnail = lessonThumbnailUrl.trim() || lesson?.thumbnail || getLessonThumbnail(lesson);
    const finalSalesCover = salesCoverUrl.trim() || lesson?.salesCoverUrl || '';

    const updatedLesson: Lesson = {
      id: lesson?.id || `aula-${Date.now()}`,
      courseId: lesson?.courseId || 'curso-mestre-abelheiro',
      moduleId,
      title: title.trim(),
      description: description.trim(),
      videoUrl: finalVideoUrl,
      // Independent fields
      lessonThumbnailUrl: finalThumbnail,
      salesCoverUrl: finalSalesCover,
      thumbnail: finalThumbnail, // Legacy compatibility
      durationMinutes: Number(durationMinutes) || 15,
      order: Number(order) || 1,
      published: true,
      moduleTitle: mod?.title || 'Módulo do Curso',
      moduleOrder: mod?.order || 1,
    };

    try {
      await saveStoredLesson(updatedLesson);
      setSuccessNotice(true);
      setTimeout(() => {
        if (onSaved) onSaved(updatedLesson);
        onClose();
      }, 600);
    } catch (err: any) {
      alert('Erro ao atualizar aula: ' + (err?.message || err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-700/80 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/90">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-amber-500" />
              <span>{lesson ? 'Editar Aula (Thumbnails e Conteúdo)' : 'Nova Aula'}</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Campos independentes para a Área de Membros (16:9) e Página de Vendas (3:4).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs">
          {successNotice && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-emerald-300 flex items-center gap-2 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Aula e imagens salvas com sucesso no sistema!</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-zinc-300 font-semibold mb-1">Título da Aula *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Aula 01 — Introdução à Meliponicultura"
              className="w-full px-3 py-2.5 bg-zinc-950 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm"
            />
          </div>

          {/* Module & Order */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-zinc-300 font-semibold mb-1">Módulo *</label>
              <select
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs"
              >
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-zinc-300 font-semibold mb-1">Ordem da Aula</label>
              <input
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs"
              />
            </div>
          </div>

          {/* SECTION A: Thumbnail da Aula (Área de Membros) */}
          <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <span>1. Thumbnail da Aula — Área de Membros (Exclusiva)</span>
              </label>
              <span className="text-[11px] text-amber-400/90 font-medium">Proporção 16:9</span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Esta imagem aparece exclusivamente dentro da Área de Alunos (cards, player e lista de conteúdos). Não altera a página de vendas.
            </p>

            {/* Preview */}
            {lessonThumbnailUrl && (
              <div className="relative aspect-video w-full max-w-sm rounded-xl overflow-hidden bg-black border border-zinc-700 shadow-md">
                <img src={lessonThumbnailUrl} alt="Preview da Thumbnail" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setLessonThumbnailUrl('')}
                  className="absolute top-2 right-2 p-1 rounded-md bg-black/70 hover:bg-red-600 text-zinc-200 hover:text-white transition-colors"
                  title="Remover miniatura"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Upload Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="file"
                ref={thumbInputRef}
                accept="image/*"
                onChange={handleThumbnailFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => thumbInputRef.current?.click()}
                disabled={isUploadingThumbnail}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold rounded-lg transition-colors cursor-pointer text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingThumbnail ? 'Processando miniatura...' : 'Alterar Thumbnail da Área de Membros'}</span>
              </button>
            </div>

            <div>
              <span className="text-[11px] text-zinc-400 block mb-1">Ou informe a URL direta da miniatura (16:9):</span>
              <input
                type="text"
                value={lessonThumbnailUrl}
                onChange={(e) => setLessonThumbnailUrl(e.target.value)}
                placeholder="https://... ou caminho local"
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-amber-500 text-xs"
              />
            </div>
          </div>

          {/* SECTION B: Capa Comercial da Aula (Página de Vendas) */}
          <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-emerald-400" />
                <span>2. Capa Comercial — Página de Vendas (Opcional / Independente)</span>
              </label>
              <span className="text-[11px] text-emerald-400/90 font-medium">Proporção 3:4 Vertical</span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Utilizada na vitrine promocional da Home de vendas. Alterar esta imagem NÃO modifica a thumbnail interna da aula.
            </p>

            {/* Preview */}
            {salesCoverUrl && (
              <div className="relative aspect-[3/4] w-36 rounded-xl overflow-hidden bg-black border border-zinc-700 shadow-md">
                <img src={salesCoverUrl} alt="Preview da Capa Comercial" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setSalesCoverUrl('')}
                  className="absolute top-2 right-2 p-1 rounded-md bg-black/70 hover:bg-red-600 text-zinc-200 hover:text-white transition-colors"
                  title="Remover capa comercial"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Upload Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="file"
                ref={salesInputRef}
                accept="image/*"
                onChange={handleSalesCoverFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => salesInputRef.current?.click()}
                disabled={isUploadingSalesCover}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-semibold rounded-lg transition-colors cursor-pointer text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingSalesCover ? 'Processando capa comercial...' : 'Alterar Capa Comercial da Aula'}</span>
              </button>
            </div>

            <div>
              <span className="text-[11px] text-zinc-400 block mb-1">Ou informe a URL direta da capa comercial:</span>
              <input
                type="text"
                value={salesCoverUrl}
                onChange={(e) => setSalesCoverUrl(e.target.value)}
                placeholder="https://... URL da capa comercial"
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 text-xs"
              />
            </div>
          </div>

          {/* SECTION C: Vídeo da Aula */}
          <VideoUploadField
            videoUrl={videoUrl}
            onChange={(url) => setVideoUrl(url)}
            label="3. Vídeo da Aula (Upload de Arquivo MP4 / WebM / MOV)"
            helperText="Faça o upload do vídeo da videoaula do seu computador ou informe um link externo."
          />

            <div className="w-36 pt-1">
              <label className="block text-zinc-400 text-[11px] mb-1">Duração estimada (minutos)</label>
              <input
                type="number"
                min={1}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-xs"
              />
            </div>

          {/* Description */}
          <div>
            <label className="block text-zinc-300 font-semibold mb-1">Descrição / Sinopse da Aula</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explique os pontos práticos e conteúdo desta aula..."
              rows={4}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition-colors cursor-pointer shadow-lg shadow-amber-500/20"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
