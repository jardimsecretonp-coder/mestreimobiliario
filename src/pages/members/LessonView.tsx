import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Clock,
  BookOpen,
  AlertCircle,
  Video,
  Edit,
  X,
} from 'lucide-react';
import {
  Lesson,
  Module,
  getStoredLessons,
  getStoredModules,
  subscribeCourseStore,
  getLessonThumbnail,
  isLessonBelongingToModule,
} from '../../services/courseStore';
import { formatVideoEmbedUrl } from '../../utils/videoHelper';
import { QuickEditLessonModal } from '../../components/admin/QuickEditLessonModal';
import { auth } from '../../lib/firebase';
import { getStoredStudentSession, subscribeStudentSession } from '../../lib/authSession';
import defaultCoverImg from '../../assets/images/editorial_negotiation_table_1798597065851.jpg';

const resolveSafeThumb = (rawUrl?: string) => {
  if (!rawUrl || rawUrl.includes('images.unsplash.com') || rawUrl.includes('mestre-abelheiro')) {
    return defaultCoverImg;
  }
  return rawUrl;
};

export const LessonView: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState<any>(auth.currentUser || getStoredStudentSession());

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

  const isAdmin = currentUser?.email?.toLowerCase().trim() === 'jardimsecretonp@gmail.com';

  const [rawLessons, setRawLessons] = useState<Lesson[]>(getStoredLessons);
  const [modules, setModules] = useState<Module[]>(getStoredModules);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [videoPlaybackError, setVideoPlaybackError] = useState(false);
  const [isMobilePlaylistOpen, setIsMobilePlaylistOpen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    const unsub = subscribeCourseStore(() => {
      setRawLessons(getStoredLessons());
      setModules(getStoredModules());
    });
    return () => unsub();
  }, []);

  const sortedLessons = useMemo(() => {
    return [...rawLessons].sort((a, b) => {
      const modA = a.moduleOrder || modules.find((m) => m.id === a.moduleId)?.order || 0;
      const modB = b.moduleOrder || modules.find((m) => m.id === b.moduleId)?.order || 0;
      if (modA !== modB) return modA - modB;
      return (a.order || 0) - (b.order || 0);
    });
  }, [rawLessons, modules]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('completedLessons');
      if (saved) setCompletedLessons(JSON.parse(saved));
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const currentLesson = sortedLessons.find((l) => l.id === lessonId) || sortedLessons[0];
  const currentIndex = sortedLessons.findIndex((l) => l.id === currentLesson?.id);
  const prevLesson = currentIndex > 0 ? sortedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < sortedLessons.length - 1
      ? sortedLessons[currentIndex + 1]
      : null;

  useEffect(() => {
    setVideoPlaybackError(false);
    setIsBuffering(false);
  }, [currentLesson?.id]);

  useEffect(() => {
    if (currentLesson?.id) {
      try {
        localStorage.setItem('lastAccessedLessonId', currentLesson.id);
        const savedProgress = localStorage.getItem('lessonProgressMap');
        const map = savedProgress ? JSON.parse(savedProgress) : {};
        if (!map[currentLesson.id]) {
          map[currentLesson.id] = 20;
          localStorage.setItem('lessonProgressMap', JSON.stringify(map));
        }
      } catch (e) {
        console.warn(e);
      }
    }
  }, [currentLesson]);

  const isCompleted = currentLesson ? completedLessons.includes(currentLesson.id) : false;

  const toggleCompleted = () => {
    if (!currentLesson) return;
    let nextList: string[];
    const progressMap = JSON.parse(localStorage.getItem('lessonProgressMap') || '{}');

    if (isCompleted) {
      nextList = completedLessons.filter((id) => id !== currentLesson.id);
      delete progressMap[currentLesson.id];
    } else {
      nextList = [...completedLessons, currentLesson.id];
      progressMap[currentLesson.id] = 100;
    }

    setCompletedLessons(nextList);
    try {
      localStorage.setItem('completedLessons', JSON.stringify(nextList));
      localStorage.setItem('lessonProgressMap', JSON.stringify(progressMap));
    } catch (e) {
      console.warn(e);
    }
  };

  const currentLessonThumb = resolveSafeThumb(getLessonThumbnail(currentLesson));
  const parsedVideo = formatVideoEmbedUrl(currentLesson?.videoUrl || '');
  const moduleObj = modules.find((m) => m.id === currentLesson?.moduleId);
  const moduleName = currentLesson?.moduleTitle || moduleObj?.title || 'Módulo do Curso';

  const hasValidVideo = Boolean(
    currentLesson?.videoUrl &&
      currentLesson.videoUrl.trim() !== '' &&
      currentLesson.videoUrl !== '#'
  );

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col pb-20">
      {/* Top Breadcrumb Bar */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <Link
            to="/members"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar ao catálogo</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs text-slate-500 font-medium truncate max-w-xs sm:max-w-md hidden sm:inline">
              {moduleName}
            </span>

            <button
              type="button"
              onClick={() => setIsMobilePlaylistOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-800 rounded-lg text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#0F2942]" />
              <span className="tabular-nums">
                Aulas ({currentIndex + 1}/{sortedLessons.length})
              </span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
                title="Editar capas e vídeo desta aula"
              >
                <Edit className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Editar aula</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Video & Content Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              {videoPlaybackError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-white">
                  <AlertCircle className="w-10 h-10 text-slate-300 mb-3" />
                  <h3 className="text-base font-semibold mb-1">
                    Vídeo temporariamente indisponível
                  </h3>
                  <p className="text-xs text-slate-300 max-w-md mb-4">
                    Não foi possível carregar a reprodução deste vídeo. Verifique sua conexão ou tente novamente.
                  </p>
                  <button
                    type="button"
                    onClick={() => setVideoPlaybackError(false)}
                    className="px-4 py-2 rounded-lg bg-white text-slate-900 font-semibold text-xs cursor-pointer"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : hasValidVideo ? (
                parsedVideo.isDirectVideo ? (
                  <div className="relative w-full h-full">
                    <video
                      key={currentLesson?.id || parsedVideo.embedUrl}
                      src={parsedVideo.embedUrl}
                      controls
                      preload="auto"
                      playsInline
                      className="w-full h-full object-contain"
                      poster={currentLessonThumb}
                      onWaiting={() => setIsBuffering(true)}
                      onPlaying={() => setIsBuffering(false)}
                      onCanPlay={() => setIsBuffering(false)}
                      onError={(e) => {
                        console.warn('Video playback warning:', e);
                      }}
                    />

                    {isBuffering && (
                      <div className="absolute inset-0 pointer-events-none bg-slate-900/60 flex flex-col items-center justify-center p-4 text-center z-20">
                        <div className="w-10 h-10 rounded-full border-2 border-white border-t-transparent animate-spin mb-3" />
                        <span className="text-sm font-medium text-white">
                          Carregando vídeo...
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <iframe
                    src={parsedVideo.embedUrl || currentLesson.videoUrl}
                    title={currentLesson.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )
              ) : (
                <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900 overflow-hidden">
                  <img
                    src={currentLessonThumb}
                    alt={currentLesson?.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-25"
                  />
                  <div className="relative z-10 flex flex-col items-center max-w-md space-y-3">
                    <div className="w-14 h-14 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white">
                      <Video className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-serif font-semibold text-white">
                      Aula em preparação
                    </h3>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      O vídeo desta aula está sendo finalizado e será publicado em breve na plataforma.
                    </p>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setIsEditModalOpen(true)}
                        className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-slate-900 text-xs font-semibold cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Adicionar link de vídeo</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Title & Completion Toggle */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-[0.14em]">
                    {moduleName} · Aula {currentLesson?.order}
                  </p>
                  <h1 className="text-xl sm:text-2xl font-serif font-semibold text-slate-900 leading-snug">
                    {currentLesson?.title}
                  </h1>
                  <div className="flex items-center gap-3 text-xs text-slate-500 pt-1 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {currentLesson?.durationMinutes} min
                    </span>
                    <span>·</span>
                    <span>
                      Aula {currentIndex + 1} de {sortedLessons.length}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleCompleted}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-xs sm:text-sm transition-colors cursor-pointer shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-[#0F2942] hover:bg-[#173B5E] text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isCompleted ? 'Aula concluída' : 'Marcar como concluída'}</span>
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-[0.14em]">
                  Sobre esta aula
                </h3>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {currentLesson?.description || 'Nenhum resumo cadastrado para esta aula.'}
                </div>
              </div>
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between gap-3">
              {prevLesson ? (
                <button
                  type="button"
                  onClick={() => navigate(`/members/lesson/${prevLesson.id}`)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <div className="text-left hidden sm:block">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider">
                      Anterior
                    </div>
                    <div className="truncate max-w-[160px] text-slate-900">{prevLesson.title}</div>
                  </div>
                  <span className="sm:hidden">Anterior</span>
                </button>
              ) : (
                <div />
              )}

              {nextLesson && (
                <button
                  type="button"
                  onClick={() => navigate(`/members/lesson/${nextLesson.id}`)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold transition-colors cursor-pointer ml-auto"
                >
                  <div className="text-right hidden sm:block">
                    <div className="text-[10px] text-slate-300 uppercase tracking-wider">
                      Próxima aula
                    </div>
                    <div className="truncate max-w-[180px]">{nextLesson.title}</div>
                  </div>
                  <span className="sm:hidden">Próxima aula</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Desktop Playlist Sidebar */}
          <div className="hidden lg:block">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 sticky top-32">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0F2942]" />
                  <h3 className="font-semibold text-sm text-slate-900">Conteúdo do curso</h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {completedLessons.length}/{sortedLessons.length}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#0F2942] rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      sortedLessons.length > 0
                        ? (completedLessons.length / sortedLessons.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                {modules.map((m) => {
                  const modLessons = sortedLessons.filter((l) => isLessonBelongingToModule(l, m));
                  if (modLessons.length === 0) return null;

                  return (
                    <div key={m.id} className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">
                        {m.title}
                      </div>

                      {modLessons.map((l) => {
                        const isCurrent = l.id === currentLesson?.id;
                        const isDone = completedLessons.includes(l.id);
                        const thumb = resolveSafeThumb(getLessonThumbnail(l));

                        return (
                          <Link
                            key={l.id}
                            to={`/members/lesson/${l.id}`}
                            className={`flex items-center gap-3 p-2 rounded-lg text-xs transition-colors border ${
                              isCurrent
                                ? 'bg-slate-100 border-[#0F2942]/30 text-slate-900 font-semibold'
                                : 'bg-white hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-200'
                            }`}
                          >
                            <div className="relative w-14 aspect-video rounded overflow-hidden flex-none bg-slate-100 border border-slate-200">
                              <img
                                src={thumb}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              {isDone ? (
                                <div className="absolute inset-0 bg-emerald-900/70 flex items-center justify-center">
                                  <CheckCircle2 className="w-4 h-4 text-white" />
                                </div>
                              ) : isCurrent ? (
                                <div className="absolute inset-0 bg-[#0F2942]/60 flex items-center justify-center">
                                  <Play className="w-3.5 h-3.5 fill-white text-white" />
                                </div>
                              ) : null}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="line-clamp-1">{l.title}</div>
                              <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                                {l.durationMinutes} min
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Playlist */}
      {isMobilePlaylistOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/50 backdrop-blur-xs lg:hidden">
          <div className="bg-white border-t border-slate-200 rounded-t-2xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#0F2942]" />
                <h3 className="font-semibold text-sm text-slate-900">Todas as aulas</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMobilePlaylistOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4">
              {modules.map((m) => {
                const modLessons = sortedLessons.filter((l) => isLessonBelongingToModule(l, m));
                if (modLessons.length === 0) return null;

                return (
                  <div key={m.id} className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      {m.title}
                    </div>
                    {modLessons.map((l) => {
                      const isCurrent = l.id === currentLesson?.id;
                      const isDone = completedLessons.includes(l.id);
                      const thumb = resolveSafeThumb(getLessonThumbnail(l));

                      return (
                        <Link
                          key={l.id}
                          to={`/members/lesson/${l.id}`}
                          onClick={() => setIsMobilePlaylistOpen(false)}
                          className={`flex items-center gap-3 p-2.5 rounded-lg text-xs border ${
                            isCurrent
                              ? 'bg-slate-100 border-[#0F2942]/30 text-slate-900 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <div className="relative w-14 aspect-video rounded overflow-hidden flex-none bg-slate-100">
                            <img
                              src={thumb}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            {isDone && (
                              <div className="absolute inset-0 bg-emerald-900/70 flex items-center justify-center">
                                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-1">{l.title}</div>
                            <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                              {l.durationMinutes} min
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {isAdmin && (
        <QuickEditLessonModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          lesson={currentLesson}
          modules={modules}
        />
      )}
    </div>
  );
};
