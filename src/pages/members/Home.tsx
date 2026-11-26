import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  BookOpen,
  Sparkles,
  AlertCircle,
  ArrowRight,
  Play,
  LayoutGrid,
  Layers,
  Plus,
  Shield,
  Download,
  Settings,
  Edit2,
  CheckCircle2
} from 'lucide-react';
import {
  Lesson,
  Module,
  Course,
  getStoredLessons,
  getStoredModules,
  getStoredCourse,
  subscribeCourseStore,
  syncWithFirestore,
  getLessonThumbnail,
  getModuleCover,
  isLessonBelongingToModule,
} from '../../services/courseStore';
import { LessonCard } from '../../components/members/LessonCard';
import { LessonRow } from '../../components/members/LessonRow';
import { StreamingHero } from '../../components/members/StreamingHero';
import { CatalogFilterBar } from '../../components/members/CatalogFilterBar';
import { QuickEditLessonModal } from '../../components/admin/QuickEditLessonModal';
import { BackupRestoreModal } from '../../components/admin/BackupRestoreModal';
import { auth } from '../../lib/firebase';
import { getStoredStudentSession, subscribeStudentSession } from '../../lib/authSession';

export const MemberHome: React.FC = () => {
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

  const [lessons, setLessons] = useState<Lesson[]>(getStoredLessons);
  const [modules, setModules] = useState<Module[]>(getStoredModules);
  const [course, setCourse] = useState<Course>(getStoredCourse);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  // View Mode: 'streaming' (horizontal rows) vs 'grid' (traditional module cards & grid)
  const [viewMode, setViewMode] = useState<'streaming' | 'grid'>('streaming');

  // Admin Quick-Edit Bar - ONLY true if logged in as master admin
  const adminMode = isAdmin;
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [isQuickEditOpen, setIsQuickEditOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  // User state from localStorage
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [lastAccessedLessonId, setLastAccessedLessonId] = useState<string | null>(null);
  const [lessonProgressMap, setLessonProgressMap] = useState<Record<string, number>>({});

  const catalogRef = useRef<HTMLDivElement>(null);

  // Subscribe to store updates
  useEffect(() => {
    const unsubscribe = subscribeCourseStore(() => {
      setLessons(getStoredLessons());
      setModules(getStoredModules());
      setCourse(getStoredCourse());
    });
    // Attempt Firestore sync silently in background
    syncWithFirestore();
    return () => unsubscribe();
  }, []);

  // Load user watch progress
  useEffect(() => {
    try {
      const savedCompleted = localStorage.getItem('completedLessons');
      if (savedCompleted) {
        setCompletedLessonIds(JSON.parse(savedCompleted));
      }

      const savedLast = localStorage.getItem('lastAccessedLessonId');
      if (savedLast) {
        setLastAccessedLessonId(savedLast);
      }

      const savedProgress = localStorage.getItem('lessonProgressMap');
      if (savedProgress) {
        setLessonProgressMap(JSON.parse(savedProgress));
      }
    } catch (e) {
      console.warn('Error reading progress:', e);
    }
  }, []);

  // Compute status and progress for any lesson
  const getLessonStatusInfo = (lessonId: string) => {
    const isCompleted = completedLessonIds.includes(lessonId);
    if (isCompleted) {
      return { status: 'completed' as const, progress: 100 };
    }
    const percent = lessonProgressMap[lessonId] || 0;
    if (percent > 0) {
      return { status: 'in_progress' as const, progress: percent };
    }
    return { status: 'not_started' as const, progress: 0 };
  };

  // Find target lesson for Hero banner
  const targetLesson = useMemo(() => {
    if (lastAccessedLessonId) {
      const found = lessons.find((l) => l.id === lastAccessedLessonId);
      if (found) return found;
    }
    const nextUncompleted = lessons.find((l) => !completedLessonIds.includes(l.id));
    if (nextUncompleted) return nextUncompleted;
    return lessons[0] || null;
  }, [lessons, lastAccessedLessonId, completedLessonIds]);

  const hasStartedAny = completedLessonIds.length > 0 || Object.keys(lessonProgressMap).length > 0 || !!lastAccessedLessonId;

  // "Continue Assistindo" list (usado internamente para status e hero)
  const continueWatchingList = useMemo(() => {
    return lessons.filter((l) => {
      const isCompleted = completedLessonIds.includes(l.id);
      const inProg = (lessonProgressMap[l.id] || 0) > 0;
      const isLast = l.id === lastAccessedLessonId;
      return (inProg || isLast) && !isCompleted;
    });
  }, [lessons, completedLessonIds, lessonProgressMap, lastAccessedLessonId]);

  // "Destaques e Aulas Recomendadas":
  // - Seleciona somente aulas válidas (título, descrição real cadastrada e thumbnail)
  // - Sem repetir a mesma aula
  // - Ordem aleatória/embaralhada não sequencial (ex: Aula 3, Aula 7, Aula 1...)
  // - Não altera a ordem oficial das aulas nos módulos
  const recommendedLessons = useMemo(() => {
    const valid = lessons.filter((l) => {
      const hasId = !!l?.id;
      const hasTitle = !!l?.title?.trim();
      const hasDesc = !!l?.description?.trim();
      const hasThumb = !!(l?.lessonThumbnailUrl?.trim() || l?.thumbnail?.trim());
      const isPublished = l?.published !== false;
      return hasId && hasTitle && hasDesc && hasThumb && isPublished;
    });

    // Desduplicação rigorosa
    const seen = new Set<string>();
    const uniqueList: Lesson[] = [];
    for (const item of valid) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        uniqueList.push(item);
      }
    }

    if (uniqueList.length === 0) return [];

    // Ordem aleatória variada entre módulos (ex: Aula 3, Aula 7, Aula 1...)
    const shuffled = [...uniqueList];
    // Embaralhamento determinístico-estável baseado em permutação para evitar saltos visuais em re-renders
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % shuffled.length;
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  }, [lessons]);

  // Lessons grouped strictly by module using authentic identifiers and order
  const modulesWithLessons = useMemo(() => {
    return modules.map((m) => {
      const moduleLessons = lessons.filter((l) => isLessonBelongingToModule(l, m));
      moduleLessons.sort((a, b) => (a.order || 0) - (b.order || 0));
      return {
        module: m,
        lessons: moduleLessons,
      };
    });
  }, [modules, lessons]);

  // Search filtered results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase().trim();
    return lessons.filter((l) => {
      const inTitle = l.title.toLowerCase().includes(q);
      const inDesc = l.description.toLowerCase().includes(q);
      const inModule = l.moduleTitle?.toLowerCase().includes(q) || false;
      return inTitle || inDesc || inModule;
    });
  }, [lessons, searchQuery]);

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const totalLessonsCount = lessons.length;
  const completedCount = completedLessonIds.length;
  const overallProgressPercent = totalLessonsCount > 0 ? (completedCount / totalLessonsCount) * 100 : 0;

  const getModuleCoverForLesson = (l: Lesson): string => {
    return getLessonThumbnail(l);
  };

  const handleOpenEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setIsQuickEditOpen(true);
  };

  const handleOpenNewLesson = () => {
    setEditingLesson(null);
    setIsQuickEditOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* 0. Top Admin / Customization Toolbar - ONLY visible to master admin */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-amber-500/10 via-zinc-900 to-zinc-950 border-b border-amber-500/20 px-4 sm:px-6 md:px-8 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-white">Área de Membros Mestre Abelheiro</span>
              <span className="hidden sm:inline text-zinc-500">•</span>
              <span className="hidden sm:inline text-zinc-400">
                {lessons.length} aulas cadastradas em {modules.length} módulos
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenNewLesson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition-all cursor-pointer shadow-sm shadow-amber-500/20 active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Aula / Capa</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBackupOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-colors cursor-pointer"
                title="Salvar cópia de backup ou restaurar aulas"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Backup & Restauração</span>
              </button>

              <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-amber-400 border border-zinc-800 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Painel Completo</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 1. HERO / DESTAQUE PRINCIPAL CINEMATOGRÁFICO */}
      <StreamingHero
        userName="Meliponicultor"
        courseTitle={course.title}
        courseDescription={course.description}
        targetLesson={targetLesson}
        hasStarted={hasStartedAny}
        totalLessons={totalLessonsCount}
        completedLessonsCount={completedCount}
        progressPercent={overallProgressPercent}
        onExploreCatalog={scrollToCatalog}
      />

      {/* 2. CATALOG FILTER BAR & VIEW MODE SWITCHER */}
      <div ref={catalogRef}>
        <div className="sticky top-16 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/80">
          <CatalogFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            modules={modules.map((m) => ({
              id: m.id,
              title: m.title,
              order: m.order,
              lessonCount: lessons.filter((l) => isLessonBelongingToModule(l, m)).length,
            }))}
          />

          {/* View mode toggle bar */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-2 flex items-center justify-between border-t border-zinc-900">
            <span className="text-xs text-zinc-400 font-medium">
              {selectedModuleId
                ? `Exibindo módulo selecionado (${lessons.filter((l) => isLessonBelongingToModule(l, modules.find((m) => m.id === selectedModuleId))).length} aulas)`
                : 'Exibindo catálogo completo de Meliponicultura'}
            </span>

            <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
              <button
                type="button"
                onClick={() => setViewMode('streaming')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewMode === 'streaming'
                    ? 'bg-amber-500 text-zinc-950 font-bold shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
                title="Modo Carrossel Streaming"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Carrossel</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-amber-500 text-zinc-950 font-bold shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
                title="Modo Grade Completa"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grade</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 pb-24">
        {/* If user is actively searching */}
        {searchResults !== null ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Resultados para:</span>
                <span className="text-amber-400 font-semibold">"{searchQuery}"</span>
              </h2>
              <span className="text-xs text-zinc-400">
                {searchResults.length} {searchResults.length === 1 ? 'aula encontrada' : 'aulas encontradas'}
              </span>
            </div>

            {searchResults.length === 0 ? (
              <div className="text-center py-16 px-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <AlertCircle className="w-12 h-12 text-zinc-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-zinc-200">Nenhuma aula encontrada</h3>
                <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
                  Tente buscar por termos como "alimentação", "jataí", "manejo", "caixa", "xarope" ou limpe a busca.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Limpar busca
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {searchResults.map((lesson) => {
                  const { status, progress } = getLessonStatusInfo(lesson.id);
                  return (
                    <LessonCard
                      key={lesson.id}
                      lesson={lesson}
                      moduleCover={getModuleCoverForLesson(lesson)}
                      status={status}
                      progressPercent={progress}
                      onQuickEdit={handleOpenEditLesson}
                      showEditButton={adminMode}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : viewMode === 'streaming' ? (
          /* 1. MODO CARROSSEL STREAMING */
          <div className="space-y-4 pt-4">
            {/* DESTAQUES E AULAS RECOMENDADAS (Mantido logo abaixo do banner/filtro com aulas variadas em ordem não-sequencial) */}
            {recommendedLessons.length > 0 && selectedModuleId === null && (
              <LessonRow
                id="discovery"
                title="Destaques & Aulas Recomendadas"
                badge="Recomendado"
                subtitle="Explore técnicas de criação, caixas racionais e manejo das abelhas"
              >
                {recommendedLessons.map((lesson) => {
                  const { status, progress } = getLessonStatusInfo(lesson.id);
                  const parentMod = modules.find((m) => isLessonBelongingToModule(lesson, m));
                  return (
                    <LessonCard
                      key={`recommended-${lesson.id}`}
                      lesson={lesson}
                      moduleName={parentMod?.title || lesson.moduleTitle}
                      moduleCover={getLessonThumbnail(lesson)}
                      status={status}
                      progressPercent={progress}
                      onQuickEdit={handleOpenEditLesson}
                      showEditButton={adminMode}
                    />
                  );
                })}
              </LessonRow>
            )}

            {/* MÓDULOS DE CONTEÚDO */}
            {modulesWithLessons
              .filter(({ module: m, lessons: modLessons }) => {
                if (selectedModuleId !== null) {
                  return m.id === selectedModuleId;
                }
                return modLessons.length > 0;
              })
              .map(({ module: m, lessons: modLessons }) => (
                <LessonRow
                  key={m.id}
                  id={`modulo-${m.id}`}
                  title={m.title}
                  subtitle={m.description}
                  countText={`${modLessons.length} ${modLessons.length === 1 ? 'aula' : 'aulas'}`}
                  action={
                    adminMode ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLesson(null);
                          setIsQuickEditOpen(true);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 font-semibold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar nesta seção</span>
                      </button>
                    ) : undefined
                  }
                >
                  {modLessons.length > 0 ? (
                    modLessons.map((lesson) => {
                      const { status, progress } = getLessonStatusInfo(lesson.id);
                      return (
                        <LessonCard
                          key={lesson.id}
                          lesson={lesson}
                          moduleName={m.title}
                          moduleCover={getLessonThumbnail(lesson)}
                          status={status}
                          progressPercent={progress}
                          onQuickEdit={handleOpenEditLesson}
                          showEditButton={adminMode}
                        />
                      );
                    })
                  ) : (
                    <div className="py-8 px-6 bg-zinc-900/40 rounded-xl border border-dashed border-zinc-800 text-zinc-400 text-sm">
                      Nenhuma aula cadastrada neste módulo ainda. Clique em "Adicionar Aula / Capa" no topo para incluir!
                    </div>
                  )}
                </LessonRow>
              ))}
          </div>
        ) : (
          /* 2. MODO GRADE COMPLETA (SALA DE AULA) */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 space-y-10">
            {modulesWithLessons
              .filter(({ module: m }) => {
                if (selectedModuleId !== null) {
                  return m.id === selectedModuleId;
                }
                return true;
              })
              .map(({ module: m, lessons: modLessons }) => (
                <div key={m.id} className="space-y-4">
                  {/* Module Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-zinc-800 gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          MÓDULO #{m.order}
                        </span>
                        <h2 className="text-xl font-bold text-white">{m.title}</h2>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">{m.description}</p>
                    </div>
                    <span className="text-xs font-semibold text-zinc-400 self-start sm:self-auto bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
                      {modLessons.length} {modLessons.length === 1 ? 'aula disponível' : 'aulas disponíveis'}
                    </span>
                  </div>

                  {/* Grid of lessons */}
                  {modLessons.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                      {modLessons.map((lesson) => {
                        const { status, progress } = getLessonStatusInfo(lesson.id);
                        return (
                          <LessonCard
                            key={lesson.id}
                            lesson={lesson}
                            moduleName={m.title}
                            moduleCover={getLessonThumbnail(lesson)}
                            status={status}
                            progressPercent={progress}
                            onQuickEdit={handleOpenEditLesson}
                            showEditButton={adminMode}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-zinc-900/30 rounded-2xl border border-dashed border-zinc-800 text-zinc-400 text-sm">
                      Módulo sem aulas cadastradas. Clique em "Adicionar Aula / Capa" para inserir.
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </main>

      {/* Admin Modals - ONLY mounted for master admin */}
      {isAdmin && (
        <>
          <QuickEditLessonModal
            isOpen={isQuickEditOpen}
            onClose={() => setIsQuickEditOpen(false)}
            lesson={editingLesson}
            modules={modules}
            defaultModuleId={selectedModuleId || undefined}
            onSaved={() => {
              setLessons(getStoredLessons());
            }}
          />

          <BackupRestoreModal
            isOpen={isBackupOpen}
            onClose={() => setIsBackupOpen(false)}
            onDataChanged={() => {
              setLessons(getStoredLessons());
              setModules(getStoredModules());
              setCourse(getStoredCourse());
            }}
          />
        </>
      )}
    </div>
  );
};
