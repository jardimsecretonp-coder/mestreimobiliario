import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit2,
  Trash2,
  ArrowLeft,
  PlayCircle,
  Upload,
  Image as ImageIcon,
  Clock,
  CheckCircle2,
  Download,
  AlertCircle,
  ExternalLink,
  Layers,
  Sparkles,
  ShoppingBag,
  X,
  Video
} from 'lucide-react';
import {
  Lesson,
  Module,
  getStoredLessons,
  getStoredModules,
  saveStoredLesson,
  deleteStoredLesson,
  subscribeCourseStore,
  getLessonThumbnail,
  getLessonSalesCover
} from '../../services/courseStore';
import { uploadLessonMedia } from '../../lib/uploadService';
import { formatVideoEmbedUrl } from '../../utils/videoHelper';
import { BackupRestoreModal } from '../../components/admin/BackupRestoreModal';
import { VideoUploadField } from '../../components/admin/VideoUploadField';

export const LessonsAdmin: React.FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>(getStoredLessons);
  const [modules, setModules] = useState<Module[]>(getStoredModules);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [moduleId, setModuleId] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  
  // Separate image states
  const [lessonThumbnailUrl, setLessonThumbnailUrl] = useState('');
  const [salesCoverUrl, setSalesCoverUrl] = useState('');

  const [durationMinutes, setDurationMinutes] = useState(20);
  const [order, setOrder] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isUploadingThumbnail, setIsUploadingThumbnail] = useState(false);
  const [isUploadingSalesCover, setIsUploadingSalesCover] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const thumbInputRef = useRef<HTMLInputElement>(null);
  const salesInputRef = useRef<HTMLInputElement>(null);

  // Subscribe to store updates
  useEffect(() => {
    const unsub = subscribeCourseStore(() => {
      setLessons(getStoredLessons());
      setModules(getStoredModules());
    });
    return () => unsub();
  }, []);

  const openNewLesson = () => {
    setEditingLessonId(null);
    setTitle('');
    setModuleId(modules[0]?.id || '');
    setDescription('');
    setVideoUrl('');
    setLessonThumbnailUrl('');
    setSalesCoverUrl('');
    setDurationMinutes(20);
    setOrder(lessons.length + 1);
    setIsModalOpen(true);
  };

  const openEditLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setTitle(lesson.title);
    setModuleId(lesson.moduleId);
    setDescription(lesson.description);
    setVideoUrl(lesson.videoUrl);
    setLessonThumbnailUrl(lesson.lessonThumbnailUrl || lesson.thumbnail || '');
    setSalesCoverUrl(lesson.salesCoverUrl || '');
    setDurationMinutes(lesson.durationMinutes);
    setOrder(lesson.order);
    setIsModalOpen(true);
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingThumbnail(true);
      const url = await uploadLessonMedia(file, 'thumbnails');
      setLessonThumbnailUrl(url);
    } catch (err: any) {
      alert(err.message || 'Falha ao processar arquivo de imagem.');
    } finally {
      setIsUploadingThumbnail(false);
    }
  };

  const handleSalesCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingSalesCover(true);
      const url = await uploadLessonMedia(file, 'covers');
      setSalesCoverUrl(url);
    } catch (err: any) {
      alert(err.message || 'Falha ao processar arquivo da capa comercial.');
    } finally {
      setIsUploadingSalesCover(false);
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Por favor, informe o título da aula.');
      return;
    }

    const targetModuleId = moduleId || modules[0]?.id;
    if (!targetModuleId) {
      alert('Nenhum módulo disponível. Cadastre um módulo primeiro.');
      return;
    }

    setLoading(true);
    const mod = modules.find((m) => m.id === targetModuleId);
    const existing = lessons.find((l) => l.id === editingLessonId);

    // Format video url
    const parsed = formatVideoEmbedUrl(videoUrl.trim());
    const finalVideo = parsed.embedUrl || videoUrl.trim() || (editingLessonId ? existing?.videoUrl || '' : '');

    // Preserve existing thumbnail if empty, or fallback gracefully
    const finalThumb = lessonThumbnailUrl.trim() || existing?.lessonThumbnailUrl || existing?.thumbnail || '/mestre-abelheiro-capa.png';
    const finalSales = salesCoverUrl.trim() || existing?.salesCoverUrl || '';

    const lessonData: Lesson = {
      id: editingLessonId || `aula-${Date.now()}`,
      courseId: 'curso-mestre-abelheiro',
      moduleId: targetModuleId,
      moduleTitle: mod?.title || 'Módulo do Curso',
      moduleOrder: mod?.order || 1,
      title: title.trim(),
      description: description.trim(),
      videoUrl: finalVideo,
      // Separate image fields with full backwards compatibility
      lessonThumbnailUrl: finalThumb,
      salesCoverUrl: finalSales,
      thumbnail: finalThumb,
      durationMinutes: Number(durationMinutes) || 15,
      order: Number(order) || lessons.length + 1,
      published: true,
    };

    try {
      await saveStoredLesson(lessonData);
      setIsModalOpen(false);
      setFeedbackMsg(`Aula "${lessonData.title}" salva com sucesso!`);
      setTimeout(() => setFeedbackMsg(null), 3500);
    } catch (err: any) {
      alert('Erro ao salvar aula: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDeleteLesson = async () => {
    if (!lessonToDelete) return;
    const { id, title } = lessonToDelete;
    try {
      setIsDeleting(true);
      await deleteStoredLesson(id);
      setLessonToDelete(null);
      setFeedbackMsg(`Aula "${title}" excluída com sucesso.`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err: any) {
      alert('Erro ao excluir aula: ' + (err?.message || err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4 sm:px-6 md:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <Link
              to="/members"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-400 mb-2 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar à Área de Membros</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
              <PlayCircle className="w-7 h-7 text-amber-500" />
              <span>Gerenciar Aulas, Capas e Vídeos</span>
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Separação técnica: Thumbnail da Área de Membros (16:9) e Capa Comercial de Vendas (3:4).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsBackupOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Backup / Restaurar</span>
            </button>
            <Link
              to="/admin/modulos"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Gerenciar Módulos</span>
            </Link>
            <button
              type="button"
              onClick={openNewLesson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Nova Aula</span>
            </button>
          </div>
        </div>

        {/* Feedback Message */}
        {feedbackMsg && (
          <div className="p-3.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 flex items-center gap-2 text-xs font-semibold animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-none" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Modal Form for Add/Edit */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-amber-500" />
                  <span>{editingLessonId ? 'Editar Aula & Capas' : 'Cadastrar Nova Aula'}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveLesson} className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Título da Aula *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Aula 01 — Introdução à Meliponicultura"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-sm"
                  />
                </div>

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

                {/* 1. Thumbnail da Aula (Área de Membros) */}
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <span>1. Thumbnail da Aula — Área de Membros (Exclusiva)</span>
                    </label>
                    <span className="text-[11px] text-amber-400/90 font-medium">16:9</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Aparece nos cards da área de membros, reprodutor de vídeo e listas. Não altera a página de vendas.
                  </p>

                  {lessonThumbnailUrl && (
                    <div className="relative w-48 aspect-video rounded-lg overflow-hidden border border-zinc-700 shadow">
                      <img src={lessonThumbnailUrl} alt="Preview Thumbnail" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setLessonThumbnailUrl('')}
                        className="absolute top-1 right-1 p-0.5 rounded bg-black/80 hover:bg-red-600 text-white"
                        title="Remover"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      ref={thumbInputRef}
                      accept="image/*"
                      onChange={handleThumbnailUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => thumbInputRef.current?.click()}
                      disabled={isUploadingThumbnail}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingThumbnail ? 'Processando miniatura...' : 'Fazer Upload da Thumbnail (16:9)'}</span>
                    </button>
                  </div>

                  <div>
                    <span className="text-[11px] text-zinc-400 block mb-1">Ou informe a URL direta da miniatura:</span>
                    <input
                      type="text"
                      value={lessonThumbnailUrl}
                      onChange={(e) => setLessonThumbnailUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-amber-500 text-xs"
                    />
                  </div>
                </div>

                {/* 2. Capa Comercial da Aula (Página de Vendas) */}
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      <span>2. Capa Comercial da Aula — Página de Vendas (Opcional)</span>
                    </label>
                    <span className="text-[11px] text-emerald-400/90 font-medium">3:4 Vertical</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Utilizada caso você queira destacar esta aula na vitrine comercial pública. Totalmente independente da thumbnail.
                  </p>

                  {salesCoverUrl && (
                    <div className="relative w-28 aspect-[3/4] rounded-lg overflow-hidden border border-zinc-700 shadow">
                      <img src={salesCoverUrl} alt="Preview Capa Comercial" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setSalesCoverUrl('')}
                        className="absolute top-1 right-1 p-0.5 rounded bg-black/80 hover:bg-red-600 text-white"
                        title="Remover"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      ref={salesInputRef}
                      accept="image/*"
                      onChange={handleSalesCoverUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => salesInputRef.current?.click()}
                      disabled={isUploadingSalesCover}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingSalesCover ? 'Processando capa comercial...' : 'Fazer Upload da Capa Comercial'}</span>
                    </button>
                  </div>

                  <div>
                    <span className="text-[11px] text-zinc-400 block mb-1">Ou informe a URL da capa comercial:</span>
                    <input
                      type="text"
                      value={salesCoverUrl}
                      onChange={(e) => setSalesCoverUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 text-xs"
                    />
                  </div>
                </div>
                {/* 3. Vídeo da Aula com Upload e Prévia */}
                <VideoUploadField
                  videoUrl={videoUrl}
                  onChange={(url) => setVideoUrl(url)}
                  label="3. Vídeo da Aula (Upload de Arquivo MP4 / WebM / MOV)"
                  helperText="Faça o upload do vídeo da videoaula direto do seu computador ou informe um link direto."
                />

                <div className="w-36">
                  <label className="block text-zinc-400 text-[11px] mb-1">Duração (minutos)</label>
                  <input
                    type="number"
                    min={1}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-700 rounded-lg text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Descrição / Sinopse</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Resumo do conteúdo prático desta aula..."
                    rows={4}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold shadow-md cursor-pointer transition-colors"
                  >
                    {loading ? 'Salvando...' : 'Salvar Aula'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* List of Lessons */}
        <div className="space-y-3">
          {lessons.map((lesson) => {
            const thumbSrc = getLessonThumbnail(lesson);
            const salesSrc = getLessonSalesCover(lesson);
            const hasCustomSales = !!lesson.salesCoverUrl;

            return (
              <div
                key={lesson.id}
                className="flex items-center justify-between p-3 sm:p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-24 aspect-video rounded-lg overflow-hidden bg-zinc-800 flex-none border border-zinc-800 shadow">
                    <img
                      src={thumbSrc}
                      alt={lesson.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wide">
                        {lesson.moduleTitle || 'Módulo'} • Aula {lesson.order}
                      </span>
                      {lesson.videoUrl && lesson.videoUrl.trim() !== '' ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 flex items-center gap-1">
                          <Video className="w-3 h-3" />
                          <span>Vídeo Pronto</span>
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-950/80 border border-amber-500/40 text-amber-400 flex items-center gap-1">
                          <Video className="w-3 h-3 opacity-60" />
                          <span>Sem Vídeo</span>
                        </span>
                      )}
                      {hasCustomSales && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 border border-emerald-500/40 text-emerald-400">
                          Capa Comercial Ativa
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white truncate">{lesson.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-zinc-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{lesson.durationMinutes} min</span>
                      </span>
                      <Link
                        to={`/members/lesson/${lesson.id}`}
                        className="text-amber-400/90 hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        <span>Ver no Player</span>
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-none">
                  <button
                    type="button"
                    onClick={() => openEditLesson(lesson)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 border border-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer transition-colors"
                    title="Upload de vídeo e edição da aula"
                  >
                    <Video className="w-3.5 h-3.5 text-amber-400 group-hover:text-zinc-950" />
                    <span>Upload Vídeo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditLesson(lesson)}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                    title="Editar Aula e Capas"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLessonToDelete(lesson)}
                    className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/40 cursor-pointer transition-colors"
                    title="Excluir Aula"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal de Confirmação de Exclusão (sem depender de window.confirm) */}
      {lessonToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-500/40 flex items-center justify-center flex-none">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Excluir Aula</h3>
                <p className="text-xs text-zinc-400">Esta ação remove a aula do curso.</p>
              </div>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Tem certeza que deseja excluir permanentemente a aula{' '}
              <strong className="text-white font-semibold">"{lessonToDelete.title}"</strong> ({lessonToDelete.moduleTitle || 'Módulo'})?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setLessonToDelete(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteLesson}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-md shadow-red-600/30"
              >
                {isDeleting ? 'Excluindo...' : 'Sim, Excluir Aula'}
              </button>
            </div>
          </div>
        </div>
      )}

      <BackupRestoreModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        onDataChanged={() => {
          setLessons(getStoredLessons());
          setModules(getStoredModules());
        }}
      />
    </div>
  );
};
