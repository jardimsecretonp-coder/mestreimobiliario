import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Layers,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  ShoppingBag,
  X,
  Video,
  PlayCircle,
  Clock,
  ExternalLink,
  Film,
  Download,
  AlertCircle,
  Filter
} from 'lucide-react';
import {
  Module,
  Lesson,
  getStoredModules,
  getStoredLessons,
  saveStoredModule,
  deleteStoredModule,
  saveStoredLesson,
  deleteStoredLesson,
  subscribeCourseStore,
  getModuleCover,
  getModuleSalesCover,
  getLessonThumbnail,
  getLessonSalesCover
} from '../../services/courseStore';
import { uploadLessonMedia } from '../../lib/uploadService';
import { formatVideoEmbedUrl } from '../../utils/videoHelper';
import { VideoUploadField } from '../../components/admin/VideoUploadField';
import { BackupRestoreModal } from '../../components/admin/BackupRestoreModal';

export const ModulesAdmin: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'modulos' ? 'modulos' : 'aulas';

  const [activeTab, setActiveTab] = useState<'aulas' | 'modulos'>(initialTab);
  const [modules, setModules] = useState<Module[]>(getStoredModules);
  const [lessons, setLessons] = useState<Lesson[]>(getStoredLessons);
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('all');
  const [videoFilter, setVideoFilter] = useState<'all' | 'with_video' | 'no_video'>('all');

  // Module modal state
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDescription, setModuleDescription] = useState('');
  const [moduleOrder, setModuleOrder] = useState<number>(1);
  const [moduleCoverUrl, setModuleCoverUrl] = useState('');
  const [moduleSalesCoverUrl, setModuleSalesCoverUrl] = useState('');
  const [isUploadingModuleCover, setIsUploadingModuleCover] = useState(false);
  const [isUploadingSalesCover, setIsUploadingSalesCover] = useState(false);

  // Lesson modal state
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonModuleId, setLessonModuleId] = useState('');
  const [lessonDescription, setLessonDescription] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonThumbnailUrl, setLessonThumbnailUrl] = useState('');
  const [lessonSalesCoverUrl, setLessonSalesCoverUrl] = useState('');
  const [lessonDuration, setLessonDuration] = useState(20);
  const [lessonOrder, setLessonOrder] = useState(1);
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);
  const [isUploadingLessonSales, setIsUploadingLessonSales] = useState(false);

  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const moduleCoverInputRef = useRef<HTMLInputElement>(null);
  const moduleSalesCoverInputRef = useRef<HTMLInputElement>(null);
  const lessonThumbInputRef = useRef<HTMLInputElement>(null);
  const lessonSalesInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = subscribeCourseStore(() => {
      setModules(getStoredModules());
      setLessons(getStoredLessons());
    });
    return () => unsub();
  }, []);

  const switchTab = (tab: 'aulas' | 'modulos') => {
    setActiveTab(tab);
    setSearchParams(tab === 'modulos' ? { tab: 'modulos' } : {});
  };

  // --- MODULE ACTIONS ---
  const openNewModuleModal = () => {
    setEditingModuleId(null);
    setModuleTitle('');
    setModuleDescription('');
    setModuleOrder(modules.length + 1);
    setModuleCoverUrl('');
    setModuleSalesCoverUrl('');
    setIsModuleModalOpen(true);
  };

  const openEditModuleModal = (m: Module) => {
    setEditingModuleId(m.id);
    setModuleTitle(m.title);
    setModuleDescription(m.description);
    setModuleOrder(m.order);
    setModuleCoverUrl(m.moduleCoverUrl || m.thumbnail || '');
    setModuleSalesCoverUrl(m.salesCoverUrl || '');
    setIsModuleModalOpen(true);
  };

  const handleModuleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingModuleCover(true);
      const url = await uploadLessonMedia(file, 'covers');
      setModuleCoverUrl(url);
    } catch (err: any) {
      alert(err.message || 'Falha ao processar capa do módulo.');
    } finally {
      setIsUploadingModuleCover(false);
    }
  };

  const handleModuleSalesCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingSalesCover(true);
      const url = await uploadLessonMedia(file, 'covers');
      setModuleSalesCoverUrl(url);
    } catch (err: any) {
      alert(err.message || 'Falha ao processar capa comercial.');
    } finally {
      setIsUploadingSalesCover(false);
    }
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleTitle.trim()) {
      alert('Por favor, informe o título do módulo.');
      return;
    }

    setLoading(true);
    const existing = modules.find((m) => m.id === editingModuleId);

    const modData: Module = {
      id: editingModuleId || `mod-${Date.now()}`,
      courseId: 'curso-mestre-abelheiro',
      title: moduleTitle.trim(),
      description: moduleDescription.trim(),
      order: Number(moduleOrder) || modules.length + 1,
      published: true,
      moduleCoverUrl: moduleCoverUrl.trim() || existing?.moduleCoverUrl || '',
      salesCoverUrl: moduleSalesCoverUrl.trim() || existing?.salesCoverUrl || '',
      thumbnail: moduleCoverUrl.trim() || moduleSalesCoverUrl.trim() || '/modules/module-1.jpg',
    };

    try {
      await saveStoredModule(modData);
      setIsModuleModalOpen(false);
      setFeedbackMsg(`Módulo "${modData.title}" salvo com sucesso!`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err: any) {
      alert('Erro ao salvar módulo no banco de dados: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);
  const [moduleToDelete, setModuleToDelete] = useState<Module | null>(null);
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

  const confirmDeleteModule = async () => {
    if (!moduleToDelete) return;
    const { id, title } = moduleToDelete;
    try {
      setIsDeleting(true);
      await deleteStoredModule(id);
      setModuleToDelete(null);
      setFeedbackMsg(`Módulo "${title}" excluído com sucesso.`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err: any) {
      alert('Erro ao excluir módulo: ' + (err?.message || err));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteModule = (m: Module) => {
    setModuleToDelete(m);
  };

  // --- LESSON ACTIONS ---
  const openNewLessonModal = (preselectedModuleId?: string) => {
    setEditingLessonId(null);
    setLessonTitle('');
    setLessonModuleId(preselectedModuleId || modules[0]?.id || '');
    setLessonDescription('');
    setLessonVideoUrl('');
    setLessonThumbnailUrl('');
    setLessonSalesCoverUrl('');
    setLessonDuration(20);
    setLessonOrder(lessons.length + 1);
    setIsLessonModalOpen(true);
  };

  const openEditLessonModal = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setLessonModuleId(lesson.moduleId);
    setLessonDescription(lesson.description);
    setLessonVideoUrl(lesson.videoUrl || '');
    setLessonThumbnailUrl(lesson.lessonThumbnailUrl || lesson.thumbnail || '');
    setLessonSalesCoverUrl(lesson.salesCoverUrl || '');
    setLessonDuration(lesson.durationMinutes || 20);
    setLessonOrder(lesson.order || 1);
    setIsLessonModalOpen(true);
  };

  const handleLessonThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingThumb(true);
      const url = await uploadLessonMedia(file, 'thumbnails');
      setLessonThumbnailUrl(url);
    } catch (err: any) {
      alert(err.message || 'Falha ao processar miniatura da aula.');
    } finally {
      setIsUploadingThumb(false);
    }
  };

  const handleLessonSalesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingLessonSales(true);
      const url = await uploadLessonMedia(file, 'covers');
      setLessonSalesCoverUrl(url);
    } catch (err: any) {
      alert(err.message || 'Falha ao processar capa comercial.');
    } finally {
      setIsUploadingLessonSales(false);
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim()) {
      alert('Por favor, informe o título da aula.');
      return;
    }

    const targetModuleId = lessonModuleId || modules[0]?.id;
    if (!targetModuleId) {
      alert('Nenhum módulo selecionado para vincular a aula.');
      return;
    }

    setLoading(true);
    const mod = modules.find((m) => m.id === targetModuleId);
    const existing = lessons.find((l) => l.id === editingLessonId);

    const parsed = formatVideoEmbedUrl(lessonVideoUrl.trim());
    const finalVideo = parsed.embedUrl || lessonVideoUrl.trim() || existing?.videoUrl || '';
    const finalThumb = lessonThumbnailUrl.trim() || existing?.lessonThumbnailUrl || existing?.thumbnail || '/mestre-abelheiro-capa.png';
    const finalSales = lessonSalesCoverUrl.trim() || existing?.salesCoverUrl || '';

    const lessonData: Lesson = {
      id: editingLessonId || `aula-${Date.now()}`,
      courseId: 'curso-mestre-abelheiro',
      moduleId: targetModuleId,
      moduleTitle: mod?.title || 'Módulo do Curso',
      moduleOrder: mod?.order || 1,
      title: lessonTitle.trim(),
      description: lessonDescription.trim(),
      videoUrl: finalVideo,
      lessonThumbnailUrl: finalThumb,
      salesCoverUrl: finalSales,
      thumbnail: finalThumb,
      durationMinutes: Number(lessonDuration) || 15,
      order: Number(lessonOrder) || lessons.length + 1,
      published: true,
    };

    try {
      await saveStoredLesson(lessonData);
      setIsLessonModalOpen(false);
      setFeedbackMsg(`Aula "${lessonData.title}" salva com sucesso!`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err: any) {
      alert('Erro ao salvar aula no banco de dados: ' + (err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLesson = (lesson: Lesson) => {
    setLessonToDelete(lesson);
  };

  // Filter lessons
  const filteredLessons = lessons.filter((lesson) => {
    const matchModule = selectedModuleFilter === 'all' || lesson.moduleId === selectedModuleFilter;
    const hasVideo = lesson.videoUrl && lesson.videoUrl.trim() !== '' && lesson.videoUrl !== '#';
    const matchVideo =
      videoFilter === 'all' ||
      (videoFilter === 'with_video' && hasVideo) ||
      (videoFilter === 'no_video' && !hasVideo);
    return matchModule && matchVideo;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-8 px-4 sm:px-6 md:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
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
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
              <Layers className="w-7 h-7 text-amber-500" />
              <span>Módulos e Aulas — Gestão & Upload de Vídeos</span>
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Faça upload dos vídeos das aulas (MP4/WebM/MOV) direto do seu computador, configure capas e organize módulos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsBackupOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Backup</span>
            </button>
            <button
              type="button"
              onClick={openNewModuleModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Novo Módulo</span>
            </button>
            <button
              type="button"
              onClick={() => openNewLessonModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
            >
              <Film className="w-4 h-4" />
              <span>+ Adicionar Aula com Vídeo</span>
            </button>
          </div>
        </div>

        {/* Feedback message */}
        {feedbackMsg && (
          <div className="p-3.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 flex items-center gap-2 text-xs font-semibold animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-none" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Top Navigation Tabs */}
        <div className="flex border-b border-zinc-800 space-x-2">
          <button
            type="button"
            onClick={() => switchTab('aulas')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'aulas'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10 rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Aulas & Upload de Vídeos ({lessons.length})</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab('modulos')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'modulos'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10 rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Módulos do Curso ({modules.length})</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: AULAS & UPLOAD DE VÍDEOS                                 */}
        {/* ============================================================== */}
        {activeTab === 'aulas' && (
          <div className="space-y-6 animate-fade-in">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-xl bg-zinc-900 border border-zinc-800">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-xs text-zinc-300 font-semibold">
                  <Filter className="w-3.5 h-3.5 text-amber-400" />
                  <span>Filtrar por Módulo:</span>
                </div>
                <select
                  value={selectedModuleFilter}
                  onChange={(e) => setSelectedModuleFilter(e.target.value)}
                  className="px-3 py-1.5 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="all">Todos os Módulos ({lessons.length} aulas)</option>
                  {modules.map((m) => {
                    const count = lessons.filter((l) => l.moduleId === m.id).length;
                    return (
                      <option key={m.id} value={m.id}>
                        {m.title} ({count} aulas)
                      </option>
                    );
                  })}
                </select>

                <select
                  value={videoFilter}
                  onChange={(e) => setVideoFilter(e.target.value as any)}
                  className="px-3 py-1.5 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="all">Todos os status</option>
                  <option value="with_video">Com Vídeo Carregado</option>
                  <option value="no_video">Sem Vídeo (Upload Pendente)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span>Total visível: <strong className="text-white">{filteredLessons.length}</strong></span>
              </div>
            </div>

            {/* List of Lessons */}
            <div className="space-y-3">
              {filteredLessons.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-zinc-900/40 border border-zinc-800 space-y-3">
                  <Video className="w-10 h-10 text-zinc-600 mx-auto" />
                  <p className="text-zinc-400 text-sm font-semibold">
                    Nenhuma aula encontrada para os filtros selecionados.
                  </p>
                  <button
                    type="button"
                    onClick={() => openNewLessonModal(selectedModuleFilter !== 'all' ? selectedModuleFilter : undefined)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-bold hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Adicionar Nova Aula Agora</span>
                  </button>
                </div>
              ) : (
                filteredLessons.map((lesson) => {
                  const thumbSrc = getLessonThumbnail(lesson);
                  const hasVideo = lesson.videoUrl && lesson.videoUrl.trim() !== '' && lesson.videoUrl !== '#';

                  return (
                    <div
                      key={lesson.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all gap-4 shadow-sm"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Thumbnail */}
                        <div className="relative w-24 sm:w-28 aspect-video rounded-lg overflow-hidden bg-zinc-800 flex-none border border-zinc-800 shadow">
                          <img
                            src={thumbSrc}
                            alt={lesson.title}
                            className="w-full h-full object-cover"
                          />
                          {hasVideo && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                              <PlayCircle className="w-6 h-6 text-amber-400" />
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wide">
                              {lesson.moduleTitle || 'Módulo'} • Aula {lesson.order}
                            </span>
                            {hasVideo ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 flex items-center gap-1 shadow-sm">
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                <span>Vídeo Ativo</span>
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/90 border border-amber-500/50 text-amber-300 flex items-center gap-1 animate-pulse">
                                <AlertCircle className="w-3 h-3 text-amber-400" />
                                <span>Upload de Vídeo Pendente</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm font-bold text-white truncate mt-0.5">
                            {lesson.title}
                          </h3>

                          <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{lesson.durationMinutes || 20} min</span>
                            </span>
                            {hasVideo && (
                              <Link
                                to={`/members/lesson/${lesson.id}`}
                                className="text-amber-400 hover:text-amber-300 flex items-center gap-1 text-[11px] font-medium"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Abrir no Player</span>
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 flex-none self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => openEditLessonModal(lesson)}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                          title="Fazer Upload do Arquivo de Vídeo ou Editar"
                        >
                          <Upload className="w-3.5 h-3.5 text-amber-400" />
                          <span>{hasVideo ? 'Trocar Vídeo' : 'Fazer Upload do Vídeo'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditLessonModal(lesson)}
                          className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                          title="Editar Aula Completa"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(lesson)}
                          className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/40 transition-colors cursor-pointer"
                          title="Excluir Aula"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: MÓDULOS DO CURSO                                         */}
        {/* ============================================================== */}
        {activeTab === 'modulos' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-500" />
                <span>Lista de Módulos Cadastrados</span>
              </h2>
              <button
                type="button"
                onClick={openNewModuleModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-lg text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Módulo</span>
              </button>
            </div>

            <div className="space-y-3">
              {modules.map((m) => {
                const memberCover = getModuleCover(m);
                const moduleLessons = lessons.filter((l) => l.moduleId === m.id);

                return (
                  <div
                    key={m.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-24 aspect-video rounded-lg overflow-hidden bg-zinc-800 flex-none border border-zinc-800 shadow">
                        <img
                          src={memberCover}
                          alt={m.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wide">
                            Módulo #{m.order}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-800 text-zinc-300">
                            {moduleLessons.length} {moduleLessons.length === 1 ? 'aula' : 'aulas'}
                          </span>
                          {m.salesCoverUrl && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-950 border border-emerald-500/40 text-emerald-400">
                              Capa de Vendas Ativa
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-white truncate mt-0.5">{m.title}</h3>
                        <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">{m.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-none self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedModuleFilter(m.id);
                          switchTab('aulas');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 border border-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer transition-colors"
                        title="Ver e fazer upload dos vídeos deste módulo"
                      >
                        <Video className="w-3.5 h-3.5 text-amber-400" />
                        <span>Ver Aulas & Vídeos</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModuleModal(m)}
                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                        title="Editar Módulo"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteModule(m)}
                        className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/40 cursor-pointer transition-colors"
                        title="Excluir Módulo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL: EDITAR / CADASTRAR AULA COM UPLOAD DE VÍDEO             */}
        {/* ============================================================== */}
        {isLessonModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-amber-500" />
                  <span>{editingLessonId ? 'Editar Aula & Upload de Vídeo' : 'Cadastrar Nova Aula com Vídeo'}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsLessonModalOpen(false)}
                  className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveLesson} className="space-y-5 text-xs">
                {/* Title */}
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Título da Aula *</label>
                  <input
                    type="text"
                    required
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="Ex: Aula 01 — Introdução à Meliponicultura Prática"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-sm"
                  />
                </div>

                {/* Module & Order */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-zinc-300 font-semibold mb-1">Módulo *</label>
                    <select
                      value={lessonModuleId}
                      onChange={(e) => setLessonModuleId(e.target.value)}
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
                      value={lessonOrder}
                      onChange={(e) => setLessonOrder(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs"
                    />
                  </div>
                </div>

                {/* --- 1. UPLOAD DE VÍDEO PRINCIPAL COM DRAG-AND-DROP E PREVIEW --- */}
                <VideoUploadField
                  videoUrl={lessonVideoUrl}
                  onChange={(url) => setLessonVideoUrl(url)}
                  label="1. Vídeo da Aula (Upload de Arquivo MP4 / WebM / MOV)"
                  helperText="Faça o upload do vídeo da sua videoaula direto do seu computador. Suporta MP4, WebM e MOV sem limite de tamanho."
                />

                {/* --- 2. THUMBNAIL DA AULA (ÁREA DE MEMBROS) --- */}
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <span>2. Thumbnail da Aula — Área de Membros</span>
                    </label>
                    <span className="text-[11px] text-amber-400 font-medium">16:9</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Miniatura exibida nos cards dos alunos e no reprodutor de vídeo.
                  </p>

                  {lessonThumbnailUrl && (
                    <div className="relative w-44 aspect-video rounded-lg overflow-hidden border border-zinc-700 shadow">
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
                      ref={lessonThumbInputRef}
                      accept="image/*"
                      onChange={handleLessonThumbUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => lessonThumbInputRef.current?.click()}
                      disabled={isUploadingThumb}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingThumb ? 'Enviando imagem...' : 'Fazer Upload da Thumbnail (16:9)'}</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={lessonThumbnailUrl}
                    onChange={(e) => setLessonThumbnailUrl(e.target.value)}
                    placeholder="Ou informe a URL direta da imagem..."
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                {/* --- 3. CAPA COMERCIAL (OPCIONAL) --- */}
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      <span>3. Capa Comercial da Aula — Página de Vendas (Opcional)</span>
                    </label>
                    <span className="text-[11px] text-emerald-400 font-medium">3:4 Vertical</span>
                  </div>

                  {lessonSalesCoverUrl && (
                    <div className="relative w-24 aspect-[3/4] rounded-lg overflow-hidden border border-zinc-700 shadow">
                      <img src={lessonSalesCoverUrl} alt="Preview Capa Comercial" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setLessonSalesCoverUrl('')}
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
                      ref={lessonSalesInputRef}
                      accept="image/*"
                      onChange={handleLessonSalesUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => lessonSalesInputRef.current?.click()}
                      disabled={isUploadingLessonSales}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingLessonSales ? 'Enviando capa...' : 'Fazer Upload da Capa Comercial'}</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={lessonSalesCoverUrl}
                    onChange={(e) => setLessonSalesCoverUrl(e.target.value)}
                    placeholder="Ou informe a URL da capa comercial..."
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 text-xs"
                  />
                </div>

                {/* Duration & Synopsis */}
                <div className="w-36">
                  <label className="block text-zinc-400 text-[11px] mb-1">Duração estimada (minutos)</label>
                  <input
                    type="number"
                    min={1}
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-700 rounded-lg text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Descrição / Sinopse da Aula</label>
                  <textarea
                    value={lessonDescription}
                    onChange={(e) => setLessonDescription(e.target.value)}
                    placeholder="Descreva o conteúdo prático e aprendizados desta aula..."
                    rows={4}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsLessonModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold shadow-md cursor-pointer transition-colors"
                  >
                    {loading ? 'Salvando...' : 'Salvar Aula'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL: EDITAR / CADASTRAR MÓDULO                                */}
        {/* ============================================================== */}
        {isModuleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-500" />
                  <span>{editingModuleId ? 'Editar Módulo' : 'Novo Módulo'}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModuleModalOpen(false)}
                  className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveModule} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-3">
                    <label className="block text-zinc-300 font-semibold mb-1">Título do Módulo *</label>
                    <input
                      type="text"
                      required
                      value={moduleTitle}
                      onChange={(e) => setModuleTitle(e.target.value)}
                      placeholder="Ex: Módulo 1 — Introdução à Meliponicultura"
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-semibold mb-1">Ordem / Posição</label>
                    <input
                      type="number"
                      min={1}
                      value={moduleOrder}
                      onChange={(e) => setModuleOrder(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Descrição do Módulo</label>
                  <textarea
                    value={moduleDescription}
                    onChange={(e) => setModuleDescription(e.target.value)}
                    placeholder="Resumo do tema do módulo..."
                    rows={3}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                {/* Capa do Módulo (Área de Membros) */}
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <span>Capa do Módulo — Área de Membros</span>
                    </label>
                    <span className="text-[11px] text-zinc-400">Exclusiva dos Alunos</span>
                  </div>

                  {moduleCoverUrl && (
                    <div className="relative w-40 aspect-video rounded-lg overflow-hidden border border-zinc-700">
                      <img src={moduleCoverUrl} alt="Preview Módulo" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setModuleCoverUrl('')}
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
                      ref={moduleCoverInputRef}
                      accept="image/*"
                      onChange={handleModuleCoverUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => moduleCoverInputRef.current?.click()}
                      disabled={isUploadingModuleCover}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold rounded-lg text-xs cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingModuleCover ? 'Processando imagem...' : 'Fazer Upload da Capa do Módulo'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={moduleCoverUrl}
                    onChange={(e) => setModuleCoverUrl(e.target.value)}
                    placeholder="Ou informe a URL direta da imagem..."
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                {/* Capa Comercial do Módulo */}
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-200 font-bold flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      <span>Capa Comercial do Módulo — Página de Vendas (Vitrine)</span>
                    </label>
                    <span className="text-[11px] text-emerald-400 font-medium">3:4 Vertical</span>
                  </div>

                  {moduleSalesCoverUrl && (
                    <div className="relative w-24 aspect-[3/4] rounded-lg overflow-hidden border border-zinc-700">
                      <img src={moduleSalesCoverUrl} alt="Preview Comercial" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setModuleSalesCoverUrl('')}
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
                      ref={moduleSalesCoverInputRef}
                      accept="image/*"
                      onChange={handleModuleSalesCoverUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => moduleSalesCoverInputRef.current?.click()}
                      disabled={isUploadingSalesCover}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-semibold rounded-lg text-xs cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingSalesCover ? 'Processando capa comercial...' : 'Fazer Upload da Capa Comercial (3:4)'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={moduleSalesCoverUrl}
                    onChange={(e) => setModuleSalesCoverUrl(e.target.value)}
                    placeholder="Ou informe a URL direta da capa comercial..."
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModuleModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition-colors cursor-pointer shadow-md shadow-amber-500/20"
                  >
                    {loading ? 'Salvando...' : 'Salvar Módulo'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Confirmação de Exclusão de Aula */}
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

        {/* Modal de Confirmação de Exclusão de Módulo */}
        {moduleToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
              <div className="flex items-center gap-3 text-red-400">
                <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-500/40 flex items-center justify-center flex-none">
                  <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Excluir Módulo</h3>
                  <p className="text-xs text-zinc-400">As aulas associadas continuarão salvas.</p>
                </div>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Tem certeza que deseja excluir o módulo{' '}
                <strong className="text-white font-semibold">"{moduleToDelete.title}"</strong>?
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setModuleToDelete(null)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={confirmDeleteModule}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-md shadow-red-600/30"
                >
                  {isDeleting ? 'Excluindo...' : 'Sim, Excluir Módulo'}
                </button>
              </div>
            </div>
          </div>
        )}

        <BackupRestoreModal
          isOpen={isBackupOpen}
          onClose={() => setIsBackupOpen(false)}
          onDataChanged={() => {
            setModules(getStoredModules());
            setLessons(getStoredLessons());
          }}
        />
      </div>
    </div>
  );
};
