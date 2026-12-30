import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  LayoutGrid,
  Layers,
  Plus,
  Download,
  Settings,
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
  const [viewMode, setViewMode] = useState<'streaming' | 'grid'>('streaming');

  const adminMode = isAdmin;
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [isQuickEditOpen, setIsQuickEditOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [lastAccessedLessonId, setLastAccessedLessonId] = useState<string | null>(null);
  const [lessonProgressMap, setLessonProgressMap] = useState<Record<string, number>>({});

  const catalogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeCourseStore(() => {
      setLessons(getStoredLessons());
      setModules(getStoredModules());
      setCourse(getStoredCourse());
    });
    syncWithFirestore();
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      const savedCompleted = localStorage.getItem('completedLessons');
      if (savedCompleted) setCompletedLessonIds(JSON.parse(savedCompleted));

      const savedLast = localStorage.getItem('lastAccessedLessonId');
      if (savedLast) setLastAccessedLessonId(savedLast);

      const savedProgress = localStorage.getItem('lessonProgressMap');
      if (savedProgress) setLessonProgressMap(JSON.parse(savedProgress));
    } catch (e) {
      console.warn('Error reading progress:', e);
    }
  }, []);

  const getLessonStatusInfo = (lessonId: string) => {
    const isCompleted = completedLessonIds.includes(lessonId);
    if (isCompleted) return { status: 'completed' as const, progress: 100 };
    const percent = lessonProgressMap[lessonId] || 0;
    if (percent > 0) return { status: 'in_progress' as const, progress: percent };
    return { status: 'not_started' as const, progress: 0 };
  };

  const targetLesson = useMemo(() => {
    if (lastAccessedLessonId) {
      const found = lessons.find((l) => l.id === lastAccessedLessonId);
      if (found) return found;
    }
    const nextUncompleted = lessons.find((l) => !completedLessonIds.includes(l.id));
    if (nextUncompleted) return nextUncompleted;
    return lessons[0] || null;
  }, [lessons, lastAccessedLessonId, completedLessonIds]);

  const hasStartedAny =
    completedLessonIds.length > 0 || Object.keys(lessonProgressMap).length > 0 || !!lastAccessedLessonId;

  const recommendedLessons = useMemo(() => {
    const valid = lessons.filter((l) => {
      const hasId = !!l?.id;
      const hasTitle = !!l?.title?.trim();
      const hasDesc = !!l?.description?.trim();
      const hasThumb = !!(l?.lessonThumbnailUrl?.trim() || l?.thumbnail?.trim());
      const isPublished = l?.published !== false;
      return hasId && hasTitle && hasDesc && hasThumb && isPublished;
    });

    const seen = new Set<string>();
    const uniqueList: Lesson[] = [];
    for (const item of valid) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        uniqueList.push(item);
      }
    }

    if (uniqueList.length === 0) return [];

    const shuffled = [...uniqueList];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % shuffled.length;
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  }, [lessons]);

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
  const overallProgressPercent =
    totalLessonsCount > 0 ? (completedCount / totalLessonsCount) * 100 : 0;

  const displayName =
    currentUser?.displayName?.split(' ')[0] ||
    currentUser?.name?.split(' ')[0] ||
    'Corretor(a)';

  const handleOpenEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setIsQuickEditOpen(true);
  };

  const handleOpenNewLesson = () => {
    setEditingLesson(null);
    setIsQuickEditOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col">
      {/* Top Admin Toolbar - ONLY visible to master admin */}
      {isAdmin && (
        <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-semibold text-slate-900">Gestão · Mestre Alto Padrão</span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="hidden sm:inline tabular-nums">
                {lessons.length} aulas em {modules.length} módulos
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenNewLesson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F2942] hover:bg-[#173B5E] text-white font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar aula</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBackupOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                title="Salvar cópia de backup ou restaurar aulas"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Backup</span>
              </button>

              <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-slate-500" />
                <span>Painel completo</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <StreamingHero
        userName={displayName}
        courseTitle={course.title}
        courseDescription={course.description}
        targetLesson={targetLesson}
        hasStarted={hasStartedAny}
        totalLessons={totalLessonsCount}
        completedLessonsCount={completedCount}
        progressPercent={overallProgressPercent}
        onExploreCatalog={scrollToCatalog}
      />

      {/* Catalog Filter Bar & View Mode Switcher */}
      <div ref={catalogRef} className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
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

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between border-t border-slate-100">
          <span className="text-xs text-slate-500 font-medium tabular-nums">
            {selectedModuleId
              ? `Exibindo módulo selecionado (${
                  lessons.filter((l) =>
                    isLessonBelongingToModule(
                      l,
                      modules.find((m) => m.id === selectedModuleId)
                    )
                  ).length
                } aulas)`
              : `Catálogo completo · ${totalLessonsCount} aulas`}
          </span>

          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('streaming')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'streaming'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Visualização em faixas"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Faixas</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Visualização em grade"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grade</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 pb-20">
        {searchResults !== null ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200">
              <h2 className="text-lg font-serif font-semibold text-slate-900">
                Resultados para <span className="text-[#0F2942]">"{searchQuery}"</span>
              </h2>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {searchResults.length}{' '}
                {searchResults.length === 1 ? 'aula encontrada' : 'aulas encontradas'}
              </span>
            </div>

            {searchResults.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white rounded-xl border border-slate-200">
                <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-slate-900">Nenhuma aula encontrada</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Tente buscar por termos como "prospecção", "objeções", "fechamento", "financiamento" ou limpe a busca.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-4 py-2 bg-[#0F2942] hover:bg-[#173B5E] text-white font-medium text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Limpar busca
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {searchResults.map((lesson) => {
                  const { status, progress } = getLessonStatusInfo(lesson.id);
                  return (
                    <LessonCard
                      key={lesson.id}
                      lesson={lesson}
                      moduleCover={getLessonThumbnail(lesson)}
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
          <div className="space-y-4 pt-4">
            {recommendedLessons.length > 0 && selectedModuleId === null && (
              <LessonRow
                id="discovery"
                title="Aulas em destaque"
                badge="Recomendadas"
                subtitle="Seleção prática para acelerar captação, atendimento e fechamento imobiliário"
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

            {modulesWithLessons
              .filter(({ module: m, lessons: modLessons }) => {
                if (selectedModuleId !== null) return m.id === selectedModuleId;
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
                        className="inline-flex items-center gap-1 text-xs text-[#0F2942] hover:text-[#173B5E] font-semibold transition-colors cursor-pointer"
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
                    <div className="py-8 px-6 bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 text-sm">
                      Nenhuma aula cadastrada neste módulo ainda.
                    </div>
                  )}
                </LessonRow>
              ))}
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
            {modulesWithLessons
              .filter(({ module: m }) => {
                if (selectedModuleId !== null) return m.id === selectedModuleId;
                return true;
              })
              .map(({ module: m, lessons: modLessons }) => (
                <div key={m.id} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-3 border-b border-slate-200 gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 font-mono">
                        Módulo {String(m.order).padStart(2, '0')}
                      </p>
                      <h2 className="text-xl font-serif font-semibold text-slate-900 mt-0.5">
                        {m.title}
                      </h2>
                      {m.description && (
                        <p className="text-xs text-slate-600 mt-1">{m.description}</p>
                      )}
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500 self-start sm:self-auto">
                      {modLessons.length}{' '}
                      {modLessons.length === 1 ? 'aula disponível' : 'aulas disponíveis'}
                    </span>
                  </div>

                  {modLessons.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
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
                    <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 text-sm">
                      Módulo sem aulas cadastradas no momento.
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </main>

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
