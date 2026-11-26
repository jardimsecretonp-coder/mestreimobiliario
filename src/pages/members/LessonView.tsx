import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  CheckCircle2, ChevronLeft, ChevronRight, Play, Clock, BookOpen, 
  Sparkles, AlertCircle, Video, Edit, X, Check, Lock 
} from 'lucide-react';
import { Lesson, Module, getStoredLessons, getStoredModules, subscribeCourseStore, getLessonThumbnail, isLessonBelongingToModule } from '../../services/courseStore';
import { formatVideoEmbedUrl } from '../../utils/videoHelper';
import { QuickEditLessonModal } from '../../components/admin/QuickEditLessonModal';
import { auth } from '../../lib/firebase';
import { getStoredStudentSession, subscribeStudentSession } from '../../lib/authSession';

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
  const [bufferPct, setBufferPct] = useState(0);

  // Subscribe to store updates
  useEffect(() => {
    const unsub = subscribeCourseStore(() => {
      setRawLessons(getStoredLessons());
      setModules(getStoredModules());
    });
    return () => unsub();
  }, []);

  // Sorted list of lessons in pedagogical order (by module order, then lesson order)
  const sortedLessons = useMemo(() => {
    return [...rawLessons].sort((a, b) => {
      const modA = a.moduleOrder || modules.find(m => m.id === a.moduleId)?.order || 0;
      const modB = b.moduleOrder || modules.find(m => m.id === b.moduleId)?.order || 0;
      if (modA !== modB) return modA - modB;
      return (a.order || 0) - (b.order || 0);
    });
  }, [rawLessons, modules]);

  // Load completed lessons
  useEffect(() => {
    try {
      const saved = localStorage.getItem('completedLessons');
      if (saved) {
        setCompletedLessons(JSON.parse(saved));
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  // Find current lesson
  const currentLesson = sortedLessons.find((l) => l.id === lessonId) || sortedLessons[0];
  const currentIndex = sortedLessons.findIndex((l) => l.id === currentLesson?.id);
  const prevLesson = currentIndex > 0 ? sortedLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 && currentIndex < sortedLessons.length - 1 ? sortedLessons[currentIndex + 1] : null;

  // Reset video error and buffer state when lesson changes
  useEffect(() => {
    setVideoPlaybackError(false);
    setIsBuffering(false);
  }, [currentLesson?.id]);

  // On mount or lesson change, save as last accessed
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

        /* trackCustomPixelEvent removed */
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
      /* trackCustomPixelEvent removed */
    }

    setCompletedLessons(nextList);
    try {
      localStorage.setItem('completedLessons', JSON.stringify(nextList));
      localStorage.setItem('lessonProgressMap', JSON.stringify(progressMap));
    } catch (e) {
      console.warn(e);
    }
  };

  const currentLessonThumb = getLessonThumbnail(currentLesson);
  const parsedVideo = formatVideoEmbedUrl(currentLesson?.videoUrl || '');
  const moduleObj = modules.find((m) => m.id === currentLesson?.moduleId);
  const moduleName = currentLesson?.moduleTitle || moduleObj?.title || 'Módulo do Curso';

  const hasValidVideo = Boolean(
    currentLesson?.videoUrl &&
    currentLesson.videoUrl.trim() !== '' &&
    currentLesson.videoUrl !== '#'
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col pb-24">
      {/* Top Breadcrumb & Mobile Playlist Bar */}
      <div className="sticky top-0 z-40 bg-zinc-900/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-6 md:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <Link
            to="/members"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-400 hover:text-amber-400 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar ao Catálogo</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs text-amber-400/90 font-medium truncate max-w-xs sm:max-w-md hidden sm:inline">
              {moduleName}
            </span>

            {/* Mobile Playlist Button */}
            <button
              type="button"
              onClick={() => setIsMobilePlaylistOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-semibold border border-zinc-700 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Ver Aulas ({currentIndex + 1}/{sortedLessons.length})</span>
            </button>

            {/* Quick Edit Modal button - ONLY for Master Admin */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-zinc-300 rounded-lg text-xs font-semibold border border-zinc-700 transition-colors cursor-pointer"
                title="Editar Capas e Vídeo desta aula"
              >
                <Edit className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Editar Aula & Capas</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Video & Content Area (2 Cols on desktop) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Player Container 16:9 */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-zinc-800/90 shadow-2xl">
              {videoPlaybackError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-zinc-950">
                  <AlertCircle className="w-12 h-12 text-amber-400 mb-3" />
                  <h3 className="text-base font-bold text-white mb-1">Vídeo temporariamente indisponível</h3>
                  <p className="text-xs text-zinc-400 max-w-md mb-4">
                    Não foi possível carregar a reprodução deste vídeo. Verifique sua conexão ou tente novamente.
                  </p>
                  <button
                    type="button"
                    onClick={() => setVideoPlaybackError(false)}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs"
                  >
                    Tentar Novamente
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
                      onProgress={(e) => {
                        const vid = e.currentTarget;
                        if (vid.buffered.length > 0 && vid.duration > 0) {
                          const ct = vid.currentTime;
                          for (let i = 0; i < vid.buffered.length; i++) {
                            if (vid.buffered.start(i) <= ct && ct <= vid.buffered.end(i)) {
                              const pct = Math.min(100, Math.round((vid.buffered.end(i) / vid.duration) * 100));
                              setBufferPct(pct);
                              break;
                            }
                          }
                        }
                      }}
                      onError={(e) => {
                        console.warn('Video playback warning:', e);
                      }}
                    />

                    {/* Overlay elegante enquanto carrega buffer */}
                    {isBuffering && (
                      <div className="absolute inset-0 pointer-events-none bg-black/50 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center z-20 animate-in fade-in duration-200">
                        <div className="w-12 h-12 rounded-full border-3 border-amber-500 border-t-transparent animate-spin mb-3 shadow-lg" />
                        <span className="text-sm font-semibold text-white drop-shadow-md">
                          Carregando vídeo em alta definição...
                        </span>
                        <span className="text-xs text-amber-300/90 mt-1 max-w-sm drop-shadow-md">
                          Aguardando buffer da rede. Se a conexão estiver oscilando, pause por 15 segundos para carregar o vídeo adiante.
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
                /* Elegant placeholder for lesson without video yet */
                <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-zinc-950 overflow-hidden">
                  <img
                    src={currentLessonThumb}
                    alt={currentLesson?.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-20 filter blur-sm"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-transparent" />
                  <div className="relative z-10 flex flex-col items-center max-w-md space-y-3">
                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-lg">
                      <Video className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-white">Aula em Gravação / Edição</h3>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      O vídeo em alta definição desta aula está sendo finalizado e estará disponível para reprodução em breve na sua plataforma.
                    </p>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setIsEditModalOpen(true)}
                        className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-amber-400 transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Adicionar Link de Vídeo</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Title, Actions & Progress Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
              <div className="space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wide">
                  {moduleName} • Aula {currentLesson?.order}
                </span>
                <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {currentLesson?.title}
                </h1>
                <div className="flex items-center gap-3 text-xs text-zinc-400 pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                    {currentLesson?.durationMinutes} minutos
                  </span>
                  <span>•</span>
                  <span className="text-emerald-400 font-medium">Qualidade HD 1080p</span>
                  <span>•</span>
                  <span className="text-zinc-400">
                    {currentIndex + 1} de {sortedLessons.length} aulas
                  </span>
                </div>
              </div>

              {/* Complete button */}
              <button
                type="button"
                onClick={toggleCompleted}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-md ${
                  isCompleted
                    ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25'
                    : 'bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-amber-500/20 active:scale-95'
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 ${isCompleted ? 'text-emerald-400' : 'text-zinc-950'}`} />
                <span>{isCompleted ? 'Aula Concluída ✓' : 'Marcar como Concluída'}</span>
              </button>
            </div>

            {/* Description / Synopsis Section */}
            <div className="space-y-3">
              <h3 className="text-xs sm:text-sm font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Sobre esta aula</span>
              </h3>
              <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 shadow-md">
                {currentLesson?.description || 'Nenhum resumo cadastrado para esta aula.'}
              </div>
            </div>

            {/* Next / Previous Navigation Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-800 gap-3">
              {prevLesson ? (
                <button
                  type="button"
                  onClick={() => navigate(`/members/lesson/${prevLesson.id}`)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white transition-all cursor-pointer active:scale-95"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <div className="text-left hidden sm:block">
                    <div className="text-[10px] text-zinc-500 uppercase">Aula Anterior</div>
                    <div className="truncate max-w-[140px] text-zinc-300">{prevLesson.title}</div>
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition-all cursor-pointer shadow-md shadow-amber-500/20 active:scale-95 ml-auto"
                >
                  <div className="text-right hidden sm:block">
                    <div className="text-[10px] text-zinc-900/80 uppercase font-semibold">Próxima Aula</div>
                    <div className="truncate max-w-[160px] text-zinc-950 font-bold">{nextLesson.title}</div>
                  </div>
                  <span className="sm:hidden">Próxima Aula</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Desktop Right Sidebar: Playlist / Modules & Lessons */}
          <div className="hidden lg:block space-y-4">
            <div className="bg-zinc-900/90 border border-zinc-800/90 rounded-2xl p-5 space-y-4 shadow-xl sticky top-20">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  <h3 className="font-bold text-sm text-white">Conteúdo do Curso</h3>
                </div>
                <span className="text-[11px] font-semibold text-amber-400">
                  {completedLessons.length}/{sortedLessons.length} concluídas
                </span>
              </div>

              {/* Course Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${sortedLessons.length > 0 ? (completedLessons.length / sortedLessons.length) * 100 : 0}%`,
                  }}
                />
              </div>

              {/* Lesson Playlist */}
              <div className="space-y-4 max-h-[640px] overflow-y-auto pr-1">
                {modules.map((m) => {
                  const modLessons = sortedLessons.filter((l) => isLessonBelongingToModule(l, m));
                  if (modLessons.length === 0) return null;

                  return (
                    <div key={m.id} className="space-y-1.5">
                      <div className="text-[11px] font-bold text-amber-400/90 uppercase tracking-wider px-2">
                        {m.title}
                      </div>

                      {modLessons.map((l) => {
                        const isCurrent = l.id === currentLesson?.id;
                        const isDone = completedLessons.includes(l.id);
                        const thumb = getLessonThumbnail(l);

                        return (
                          <Link
                            key={l.id}
                            to={`/members/lesson/${l.id}`}
                            className={`flex items-center gap-3 p-2.5 rounded-xl text-xs transition-all ${
                              isCurrent
                                ? 'bg-amber-500/15 border border-amber-500/40 text-amber-300 font-semibold shadow-sm'
                                : 'bg-zinc-950/60 hover:bg-zinc-800/80 text-zinc-300 border border-zinc-800/60'
                            }`}
                          >
                            {/* Thumbnail mini preview */}
                            <div className="relative w-14 aspect-video rounded-md overflow-hidden flex-none bg-black border border-zinc-800">
                              <img src={thumb} alt="" className="w-full h-full object-cover" />
                              {isDone ? (
                                <div className="absolute inset-0 bg-emerald-950/80 flex items-center justify-center">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                </div>
                              ) : isCurrent ? (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <Play className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                </div>
                              ) : null}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="line-clamp-1">{l.title}</div>
                              <div className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                                <Clock className="w-2.5 h-2.5" />
                                <span>{l.durationMinutes} min</span>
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

      {/* Mobile Drawer Playlist Modal */}
      {isMobilePlaylistOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/80 backdrop-blur-sm lg:hidden animate-fade-in">
          <div className="bg-zinc-900 border-t border-zinc-700 rounded-t-3xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm text-white">Todas as Aulas do Curso</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMobilePlaylistOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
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
                    <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      {m.title}
                    </div>
                    {modLessons.map((l) => {
                      const isCurrent = l.id === currentLesson?.id;
                      const isDone = completedLessons.includes(l.id);
                      const thumb = getLessonThumbnail(l);

                      return (
                        <Link
                          key={l.id}
                          to={`/members/lesson/${l.id}`}
                          onClick={() => setIsMobilePlaylistOpen(false)}
                          className={`flex items-center gap-3 p-3 rounded-xl text-xs ${
                            isCurrent
                              ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold'
                              : 'bg-zinc-950 border border-zinc-800 text-zinc-300'
                          }`}
                        >
                          <div className="relative w-14 aspect-video rounded overflow-hidden flex-none bg-black">
                            <img src={thumb} alt="" className="w-full h-full object-cover" />
                            {isDone && (
                              <div className="absolute inset-0 bg-emerald-950/80 flex items-center justify-center">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-1">{l.title}</div>
                            <div className="text-[10px] text-zinc-500 mt-0.5">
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

      {/* Quick Edit Modal */}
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
