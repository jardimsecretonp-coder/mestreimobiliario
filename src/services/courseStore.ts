import { collection, doc, setDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from './firebase';

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  totalLessons: number;
  durationHours: number;
  category: string;
  published: boolean;
  instructor?: string;
  instructorRole?: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  published: boolean;
  moduleCoverUrl?: string; // Capa exclusiva do módulo na área de membros
  salesCoverUrl?: string;  // Capa comercial do módulo para a página de vendas
  thumbnail?: string;      // Legado mantido para compatibilidade
}

export interface Lesson {
  id: string;
  moduleId: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail: string;           // Legado/fallback mantido para compatibilidade total
  lessonThumbnailUrl?: string; // Thumbnail exclusiva da aula na área de membros (16:9)
  salesCoverUrl?: string;      // Capa promocional da aula na página de vendas (se houver)
  durationMinutes: number;
  order: number;
  published: boolean;
  moduleTitle?: string;
  moduleOrder?: number;
  materials?: { title: string; url: string }[];
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  thumbnail: string;
  images: string[];
  category: string;
  stock: number;
  published: boolean;
  badge?: string;
}

// -------------------- Initial Real Data --------------------
export const defaultCourse: Course = {
  id: 'curso-mestre-imobiliario',
  title: 'Mestre Imobiliário — Treinamento para Corretores de Alta Performance',
  description: 'Domine a prospecção ativa, técnicas avançadas de negociação, fechamento de alto padrão e gestão de carteira para multiplicar suas comissões no mercado imobiliário.',
  thumbnail: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80',
  totalLessons: 9,
  durationHours: 16,
  category: 'Vendas e Alta Performance Imobiliária',
  published: true,
  instructor: 'Mestre Imobiliário',
  instructorRole: 'Especialista em Vendas Imobiliárias e Alta Performance',
};

export const defaultModules: Module[] = [
  {
    "id": "mod-1",
    "title": "Módulo 1 — Fundamentos do Mercado Imobiliário & Mindset",
    "description": "Entenda a dinâmica do mercado atual, o perfil do corretor milionário e como desenvolver a mentalidade vencedora.",
    "courseId": "curso-mestre-imobiliario",
    "order": 1,
    "published": true
  },
  {
    "id": "mod-2",
    "title": "Módulo 2 — Prospecção Ativa & Captação de Exclusividade",
    "description": "Estratégias avançadas para gerar leads qualificados todos os dias e captar imóveis com exclusividade.",
    "courseId": "curso-mestre-imobiliario",
    "order": 2,
    "published": true
  },
  {
    "id": "mod-3",
    "title": "Módulo 3 — Técnicas Avançadas de Atendimento & Rapport",
    "description": "Como conduzir o primeiro atendimento, gerar conexão imediata e identificar as reais necessidades do cliente.",
    "courseId": "curso-mestre-imobiliario",
    "order": 3,
    "published": true
  },
  {
    "id": "mod-4",
    "title": "Módulo 4 — Apresentação e Venda de Imóveis de Alto Padrão",
    "description": "Técnicas de storytelling, valorização de diferenciais arquitetônicos e condução de visitas presenciais impecáveis.",
    "courseId": "curso-mestre-imobiliario",
    "order": 4,
    "published": true
  },
  {
    "id": "mod-5",
    "title": "Módulo 5 — Contorno de Objeções & Técnicas de Fechamento",
    "description": "Como lidar com objeções de preço, prazo e concorrência, conduzindo o cliente ao fechamento com segurança.",
    "courseId": "curso-mestre-imobiliario",
    "order": 5,
    "published": true
  },
  {
    "id": "mod-6",
    "title": "Módulo 6 — Documentação, Financiamento e Crédito Imobiliário",
    "description": "Domine certidões, análise de crédito bancário, FGTS, repasse e trâmites cartorários sem erros.",
    "courseId": "curso-mestre-imobiliario",
    "order": 6,
    "published": true
  },
  {
    "id": "mod-7",
    "title": "Módulo 7 — Parcerias Imobiliárias e Networking de Sucesso",
    "description": "Como fazer parcerias lucrativas com outros corretores e construtoras para multiplicar seu volume de negócios.",
    "courseId": "curso-mestre-imobiliario",
    "order": 7,
    "published": true
  },
  {
    "id": "mod-8",
    "title": "Módulo 8 — Marketing Digital e Redes Sociais para Corretores",
    "description": "Como usar Instagram, tráfego pago e portais imobiliários para atrair compradores e vendedores altamente qualificados.",
    "courseId": "curso-mestre-imobiliario",
    "order": 8,
    "published": true
  },
  {
    "id": "mod-9",
    "title": "Módulo 9 — Gestão de Carteira e Pós-Venda Rentável",
    "description": "Como fidelizar clientes, gerar indicações constantes e construir uma carteira de investimentos duradoura.",
    "courseId": "curso-mestre-imobiliario",
    "order": 9,
    "published": true
  }
];

export const defaultLessons: Lesson[] = [
  {
    "id": "aula-1",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-1",
    "moduleTitle": "Módulo 1 — Fundamentos do Mercado Imobiliário & Mindset",
    "title": "Aula 1 — O Perfil do Corretor de Alta Performance",
    "description": "Descubra os hábitos, rotinas e mentalidades que diferenciam os corretores comuns dos profissionais que faturam múltiplos dígitos por ano.",
    "durationMinutes": 15,
    "order": 1,
    "moduleOrder": 1,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236506641?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-2",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-2",
    "moduleTitle": "Módulo 2 — Prospecção Ativa & Captação de Exclusividade",
    "title": "Aula 2 — Estratégias Inabaláveis de Prospecção Ativa",
    "description": "Como abordar proprietários, utilizar redes sociais e criar fontes diárias de novos leads sem depender exclusivamente de portais imobiliários.",
    "durationMinutes": 20,
    "order": 2,
    "moduleOrder": 2,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236509582?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-3",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-3",
    "moduleTitle": "Módulo 3 — Técnicas Avançadas de Atendimento & Rapport",
    "title": "Aula 3 — O Atendimento Magnético e Qualificação de Leads",
    "description": "Aprenda a técnica de qualificação expressa para identificar rapidamente o orçamento, urgência e poder de decisão do cliente.",
    "durationMinutes": 18,
    "order": 3,
    "moduleOrder": 3,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236509869?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-4",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-4",
    "moduleTitle": "Módulo 4 — Apresentação e Venda de Imóveis de Alto Padrão",
    "title": "Aula 4 — Conduzindo Visitas Perfeitas em Imóveis de Luxo",
    "description": "Como preparar o imóvel, criar um ambiente acolhedor e apresentar os diferenciais que geram desejo imediato de compra no cliente.",
    "durationMinutes": 22,
    "order": 4,
    "moduleOrder": 4,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236509942?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-5",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-5",
    "moduleTitle": "Módulo 5 — Contorno de Objeções & Técnicas de Fechamento",
    "title": "Aula 5 — Neutralizando Objeções de Preço e Concorrentes",
    "description": "Métodos psicológicos e comerciais comprovados para responder 'está muito caro' ou 'vou pensar' e fechar o negócio no mesmo dia.",
    "durationMinutes": 25,
    "order": 5,
    "moduleOrder": 5,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236510000?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-6",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-6",
    "moduleTitle": "Módulo 6 — Documentação, Financiamento e Crédito Imobiliário",
    "title": "Aula 6 — Descomplicando Certidões e Financiamento Bancário",
    "description": "Tudo o que o corretor precisa saber sobre análise de crédito, FGTS e segurança jurídica para evitar qualquer surpresa no cartório.",
    "durationMinutes": 19,
    "order": 6,
    "moduleOrder": 6,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236506641?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-7",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-7",
    "moduleTitle": "Módulo 7 — Parcerias Imobiliárias e Networking de Sucesso",
    "title": "Aula 7 — Lucrando com Parcerias e Co-Corretagem",
    "description": "Como estabelecer regras claras de divisão de comissão e acelerar o giro dos seus imóveis captados através de parcerias estratégicas.",
    "durationMinutes": 16,
    "order": 7,
    "moduleOrder": 7,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236509582?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-8",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-8",
    "moduleTitle": "Módulo 8 — Marketing Digital e Redes Sociais para Corretores",
    "title": "Aula 8 — Criando Conteúdo que Atrai Compradores no Instagram",
    "description": "Aprenda a gravar tours de imóveis profissionais, patrocinar anúncios eficientes e lotar sua agenda de clientes interessados.",
    "durationMinutes": 21,
    "order": 8,
    "moduleOrder": 8,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236509869?title=0&byline=0&portrait=0"
  },
  {
    "id": "aula-9",
    "courseId": "curso-mestre-imobiliario",
    "moduleId": "mod-9",
    "moduleTitle": "Módulo 9 — Gestão de Carteira e Pós-Venda Rentável",
    "title": "Aula 9 — Fidelização e Geração de Indicações Constantes",
    "description": "Como transformar um cliente satisfeito em uma máquina de novas indicações e construir uma carreira de sucesso a longo prazo.",
    "durationMinutes": 17,
    "order": 9,
    "moduleOrder": 9,
    "published": true,
    "thumbnail": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "videoUrl": "https://player.vimeo.com/video/1236509942?title=0&byline=0&portrait=0"
  }
];

export const defaultProducts: Product[] = [
  {
    id: 'prod-mel-puro-300g',
    title: 'Mel Puro de Abelha Jataí (300g)',
    description: 'Mel medicinal 100% puro, colhido com método a vácuo, maturado naturalmente. Sabor delicado e propriedades imunoestimulantes comprovadas.',
    price: 97.0,
    originalPrice: 120.0,
    thumbnail: 'https://images.unsplash.com/photo-1587593655182-95f7004fcd2d?auto=format&fit=crop&w=800&q=80',
    images: ['https://images.unsplash.com/photo-1587593655182-95f7004fcd2d?auto=format&fit=crop&w=800&q=80'],
    category: 'Produtos do Meliponário',
    stock: 15,
    published: true,
    badge: 'Mais Vendido',
  },
  {
    id: 'prod-caixa-inpa-jatai',
    title: 'Caixa Racional INPA Padrão Jataí (Madeira Nobre)',
    description: 'Caixa modelo INPA com ninho, sobre-ninho e 2 melgueiras. Madeira espessa de 2.5cm para excelente isolamento térmico e lâminas de acetato.',
    price: 119.0,
    originalPrice: 149.0,
    thumbnail: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=80',
    images: ['https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=80'],
    category: 'Caixas e Equipamentos',
    stock: 20,
    published: true,
    badge: 'Qualidade Premium',
  },
  {
    id: 'prod-atrativo-feromonio',
    title: 'Atrativo Concentrado para Ninhos-Isca (100ml)',
    description: 'Composto exclusivo à base de própolis, geoprópolis e cerume de múltiplas espécies. Taxa comprovada de captura de até 85% na primavera.',
    price: 59.9,
    originalPrice: 75.0,
    thumbnail: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=800&q=80',
    images: ['https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=800&q=80'],
    category: 'Manejo e Capturas',
    stock: 35,
    published: true,
    badge: 'Alta Eficácia',
  },
  {
    id: 'prod-extrator-vacuo',
    title: 'Sugador / Extrator a Vácuo para Mel de ASF',
    description: 'Equipamento essencial para colheita higiênica sem danificar os potes de pólen nem contaminar o mel.',
    price: 189.0,
    originalPrice: 239.0,
    thumbnail: 'https://images.unsplash.com/photo-1587593655182-95f7004fcd2d?auto=format&fit=crop&w=800&q=80',
    images: ['https://images.unsplash.com/photo-1587593655182-95f7004fcd2d?auto=format&fit=crop&w=800&q=80'],
    category: 'Caixas e Equipamentos',
    stock: 8,
    published: true,
    badge: 'Essencial',
  },
];

// LocalStorage Keys
const KEYS = {
  LESSONS: 'mestre_abelheiro_lessons_v12',
  MODULES: 'mestre_abelheiro_modules_v12',
  COURSE: 'mestre_abelheiro_course_v3',
  PRODUCTS: 'mestre_abelheiro_products_v3',
};

// Purge obsolete local storage caches that contained duplicate 20 mock lessons
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    window.localStorage.removeItem('mestre_abelheiro_lessons_v7');
    window.localStorage.removeItem('mestre_abelheiro_modules_v7');
    window.localStorage.removeItem('mestre_abelheiro_lessons_v6');
    window.localStorage.removeItem('mestre_abelheiro_modules_v6');
  } catch (e) {
    // Ignore error
  }
}

// Event emitter for reactive state updates
type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeCourseStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  });
}

// In-memory fallback
const memoryStorage = new Map<string, string>();

function safeGetItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch (e) {
    console.warn(e);
  }
  return memoryStorage.get(key) || null;
}

function safeSetItem(key: string, val: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, val);
      return;
    }
  } catch (e) {
    console.warn('LocalStorage save failed, falling back to in-memory:', e);
  }
  memoryStorage.set(key, val);
}

// -------------------- Image Resolution Helpers & Fallbacks --------------------
export const DEFAULT_LESSON_THUMBNAIL = '/mestre-abelheiro-capa.png';
export const DEFAULT_SALES_COVER = '/modules/module-1.jpg';
export const DEFAULT_MODULE_COVER = '/modules/module-1.jpg';

/**
 * Retorna a thumbnail exclusiva da aula para uso na Área de Membros (cards, player, continue assistindo).
 * Prioriza lessonThumbnailUrl cadastrada no Firebase, com fallback não-destrutivo para thumbnail e imagem padrão.
 */
export function getLessonThumbnail(lesson?: Lesson | null): string {
  if (!lesson) return DEFAULT_LESSON_THUMBNAIL;
  return lesson.lessonThumbnailUrl?.trim() || lesson.thumbnail?.trim() || DEFAULT_LESSON_THUMBNAIL;
}

/**
 * Retorna a capa promocional de vendas da aula (se houver uso comercial).
 * Prioriza salesCoverUrl, com fallback para thumbnail.
 */
export function getLessonSalesCover(lesson?: Lesson | null): string {
  if (!lesson) return DEFAULT_SALES_COVER;
  return lesson.salesCoverUrl?.trim() || lesson.thumbnail?.trim() || DEFAULT_SALES_COVER;
}

/**
 * Retorna a capa exclusiva do módulo para uso na Área de Membros.
 * Prioriza moduleCoverUrl, com fallback para thumbnail.
 */
export function getModuleCover(module?: Module | null): string {
  if (!module) return DEFAULT_MODULE_COVER;
  return module.moduleCoverUrl?.trim() || module.thumbnail?.trim() || DEFAULT_MODULE_COVER;
}

/**
 * Retorna a capa comercial do módulo exclusiva da Página de Vendas.
 * Prioriza mapa de capas da landing page e salesCoverUrl, com fallback para thumbnail.
 */
export function getModuleSalesCover(
  module?: Module | null,
  landingCoversMap?: Record<string, string>
): string {
  if (!module) return DEFAULT_SALES_COVER;
  if (landingCoversMap) {
    const fromMap =
      landingCoversMap[module.id] ||
      landingCoversMap[`m${module.order}`] ||
      landingCoversMap[`mod-${module.order}`] ||
      landingCoversMap[module.id.replace('mod-', 'm')] ||
      landingCoversMap[module.id.replace('m', 'mod-')];
    if (fromMap) return fromMap;
  }
  return module.salesCoverUrl?.trim() || module.thumbnail?.trim() || DEFAULT_SALES_COVER;
}

/**
 * Associa rigorosamente uma aula ao seu módulo correspondente.
 * Prioriza o identificador único real (lesson.moduleId === module.id) e normalização estrita.
 * NUNCA utiliza includes() de substring parcial (evita o bug de Módulo 1 puxar Módulos 10, 11 e 12).
 */
export function isLessonBelongingToModule(lesson?: Lesson | null, module?: Module | null): boolean {
  if (!lesson || !module) return false;

  // 1. Identificador exato real do Firebase (ex: 'mod-1' === 'mod-1')
  if (lesson.moduleId && module.id) {
    if (lesson.moduleId === module.id) return true;

    // Normalização estrita para casos como 'mod-1' vs '1'
    const normLessonMod = lesson.moduleId.toLowerCase().replace(/^mod-?/i, '');
    const normModId = module.id.toLowerCase().replace(/^mod-?/i, '');
    if (normLessonMod && normModId && normLessonMod === normModId) {
      return true;
    }
  }

  // 2. Ordem numérica estrita do módulo (somente igualdade exata ===, jamais .includes)
  if (lesson.moduleOrder !== undefined && module.order !== undefined) {
    if (Number(lesson.moduleOrder) === Number(module.order)) {
      return true;
    }
  }

  // 3. Título completo exato do módulo (somente se moduleId não foi informado)
  if (lesson.moduleTitle && module.title) {
    if (lesson.moduleTitle.trim().toLowerCase() === module.title.trim().toLowerCase()) {
      return true;
    }
  }

  return false;
}

// -------------------- Merge Helpers to Prevent Data Loss --------------------
export function mergeLessonsWithDefaults(remoteList: Lesson[]): Lesson[] {
  if (!remoteList || !Array.isArray(remoteList) || remoteList.length === 0) {
    return defaultLessons;
  }
  // When Firestore has lessons, Firestore is the 100% authoritative source of truth!
  // Do NOT overlay or append old default mock lessons.
  const result = [...remoteList].sort((a, b) => (a.order || 0) - (b.order || 0));
  return result;
}

export function mergeModulesWithDefaults(remoteList: Module[]): Module[] {
  if (!remoteList || !Array.isArray(remoteList) || remoteList.length === 0) {
    return defaultModules;
  }
  // When Firestore has modules, Firestore is the 100% authoritative source of truth!
  // Do NOT overlay or append old default mock modules.
  const result = [...remoteList].sort((a, b) => (a.order || 0) - (b.order || 0));
  return result;
}

// -------------------- Live Store Cache & State --------------------
function getInitialLessons(): Lesson[] {
  try {
    const raw = safeGetItem(KEYS.LESSONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return mergeLessonsWithDefaults(parsed);
      }
    }
  } catch {}
  return defaultLessons;
}

function getInitialModules(): Module[] {
  try {
    const raw = safeGetItem(KEYS.MODULES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return mergeModulesWithDefaults(parsed);
      }
    }
  } catch {}
  return defaultModules;
}

let liveLessons: Lesson[] = getInitialLessons();
let liveModules: Module[] = getInitialModules();
let liveCourse: Course = defaultCourse;
let liveProducts: Product[] = defaultProducts;

// -------------------- Automatic Real-Time Firestore Synchronization --------------------
if (typeof window !== 'undefined' && db) {
  try {
    // 1. Lessons Realtime Listener
    onSnapshot(
      collection(db, 'lessons'),
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteList: Lesson[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as any),
          }));
          const merged = mergeLessonsWithDefaults(remoteList);
          liveLessons = merged;
          safeSetItem(KEYS.LESSONS, JSON.stringify(merged));
          notifyListeners();
        }
      },
      (err) => {
        console.warn('Realtime lessons listener note:', err);
      }
    );

    // 2. Modules Realtime Listener
    onSnapshot(
      collection(db, 'modules'),
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteList: Module[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as any),
          }));
          const merged = mergeModulesWithDefaults(remoteList);
          liveModules = merged;
          safeSetItem(KEYS.MODULES, JSON.stringify(merged));
          notifyListeners();
        }
      },
      (err) => {
        console.warn('Realtime modules listener note:', err);
      }
    );

    // 3. Products Realtime Listener
    onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteList: Product[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as any),
          }));
          liveProducts = remoteList;
          safeSetItem(KEYS.PRODUCTS, JSON.stringify(remoteList));
          notifyListeners();
        }
      },
      (err) => {
        console.warn('Realtime products listener note:', err);
      }
    );
  } catch (err) {
    console.warn('Firestore snapshot setup notice:', err);
  }
}

// -------------------- Course Getters & Savers --------------------
export function getStoredCourse(): Course {
  return liveCourse;
}

export function saveStoredCourse(course: Course): void {
  liveCourse = course;
  safeSetItem(KEYS.COURSE, JSON.stringify(course));
  notifyListeners();
  if (db) {
    setDoc(doc(db, 'courses', course.id), course, { merge: true }).catch(() => {});
  }
}

// -------------------- Modules Getters & Savers --------------------
// -------------------- Safe Data Sanitization for Firestore --------------------
export function cleanForFirestore<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        result[key] = cleanForFirestore(value);
      } else {
        result[key] = value;
      }
    }
  }
  return result;
}

// -------------------- Modules Getters & Savers --------------------
export function getStoredModules(): Module[] {
  return liveModules;
}

export async function saveStoredModule(moduleData: Module): Promise<Module> {
  const cleanModule: Module = {
    ...moduleData,
    courseId: moduleData.courseId || 'curso-mestre-abelheiro',
    title: (moduleData.title || '').trim(),
    description: (moduleData.description || '').trim(),
    order: Number(moduleData.order) || 1,
    published: moduleData.published !== false,
    moduleCoverUrl: (moduleData.moduleCoverUrl || moduleData.thumbnail || DEFAULT_MODULE_COVER).trim(),
    salesCoverUrl: (moduleData.salesCoverUrl || '').trim(),
    thumbnail: (moduleData.moduleCoverUrl || moduleData.thumbnail || DEFAULT_MODULE_COVER).trim(),
  };

  const current = [...liveModules];
  const index = current.findIndex((m) => m.id === cleanModule.id);
  if (index >= 0) {
    current[index] = { ...current[index], ...cleanModule };
  } else {
    current.push(cleanModule);
  }
  current.sort((a, b) => (a.order || 0) - (b.order || 0));
  liveModules = current;
  safeSetItem(KEYS.MODULES, JSON.stringify(current));
  notifyListeners();

  if (db) {
    try {
      const payload = cleanForFirestore(cleanModule);
      await setDoc(doc(db, 'modules', cleanModule.id), payload, { merge: true });
    } catch (err) {
      console.error('Failed to sync module to Firestore:', err);
      throw err;
    }
  }

  return cleanModule;
}

export async function deleteStoredModule(id: string): Promise<void> {
  liveModules = liveModules.filter((m) => m.id !== id);
  safeSetItem(KEYS.MODULES, JSON.stringify(liveModules));
  notifyListeners();

  if (db) {
    try {
      await deleteDoc(doc(db, 'modules', id));
    } catch (err) {
      console.error('Failed to delete module from Firestore:', err);
      throw err;
    }
  }
}

// -------------------- Lessons Getters & Savers --------------------
export function getStoredLessons(): Lesson[] {
  return liveLessons;
}

export async function saveStoredLesson(lessonData: Lesson): Promise<Lesson> {
  const mod = liveModules.find((m) => m.id === lessonData.moduleId);
  const cleanLesson: Lesson = {
    ...lessonData,
    courseId: lessonData.courseId || 'curso-mestre-abelheiro',
    moduleId: lessonData.moduleId,
    moduleTitle: mod?.title || lessonData.moduleTitle || 'Módulo do Curso',
    moduleOrder: Number(mod?.order ?? lessonData.moduleOrder ?? 1),
    title: (lessonData.title || '').trim(),
    description: (lessonData.description || '').trim(),
    videoUrl: (lessonData.videoUrl || '').trim(),
    salesCoverUrl: (lessonData.salesCoverUrl || '').trim(),
    lessonThumbnailUrl: (lessonData.lessonThumbnailUrl || lessonData.thumbnail || DEFAULT_LESSON_THUMBNAIL).trim(),
    thumbnail: (lessonData.lessonThumbnailUrl || lessonData.thumbnail || DEFAULT_LESSON_THUMBNAIL).trim(),
    durationMinutes: Number(lessonData.durationMinutes) || 15,
    order: Number(lessonData.order) || 1,
    published: lessonData.published !== false,
  };

  if (Array.isArray(lessonData.materials) && lessonData.materials.length > 0) {
    cleanLesson.materials = lessonData.materials;
  }

  const current = [...liveLessons];
  const index = current.findIndex((l) => l.id === cleanLesson.id);
  if (index >= 0) {
    current[index] = { ...current[index], ...cleanLesson };
  } else {
    current.push(cleanLesson);
  }
  current.sort((a, b) => (a.order || 0) - (b.order || 0));
  liveLessons = current;
  safeSetItem(KEYS.LESSONS, JSON.stringify(current));
  notifyListeners();

  if (db) {
    try {
      const payload = cleanForFirestore(cleanLesson);
      await setDoc(doc(db, 'lessons', cleanLesson.id), payload, { merge: true });
    } catch (err) {
      console.error('Failed to sync lesson to Firestore:', err);
      throw err;
    }
  }

  return cleanLesson;
}

export async function deleteStoredLesson(id: string): Promise<void> {
  liveLessons = liveLessons.filter((l) => l.id !== id);
  safeSetItem(KEYS.LESSONS, JSON.stringify(liveLessons));
  notifyListeners();

  if (db) {
    try {
      await deleteDoc(doc(db, 'lessons', id));
    } catch (err) {
      console.error('Failed to delete lesson from Firestore:', err);
      throw err;
    }
  }
}

// -------------------- Products Getters & Savers --------------------
export function getStoredProducts(): Product[] {
  return liveProducts;
}

export function saveStoredProduct(product: Product): void {
  const current = [...liveProducts];
  const index = current.findIndex((p) => p.id === product.id);
  if (index >= 0) {
    current[index] = product;
  } else {
    current.push(product);
  }
  liveProducts = current;
  safeSetItem(KEYS.PRODUCTS, JSON.stringify(current));
  notifyListeners();

  if (db) {
    setDoc(doc(db, 'products', product.id), product, { merge: true }).catch(() => {});
  }
}

export function deleteStoredProduct(id: string): void {
  liveProducts = liveProducts.filter((p) => p.id !== id);
  safeSetItem(KEYS.PRODUCTS, JSON.stringify(liveProducts));
  notifyListeners();

  if (db) {
    deleteDoc(doc(db, 'products', id)).catch(() => {});
  }
}

// -------------------- Granular Field Update Helpers --------------------
export async function updateLessonThumbnail(
  lessonId: string,
  lessonThumbnailUrl: string
): Promise<void> {
  const cleanUrl = lessonThumbnailUrl.trim();
  const les = liveLessons.find((l) => l.id === lessonId);
  if (les) {
    saveStoredLesson({
      ...les,
      lessonThumbnailUrl: cleanUrl,
      thumbnail: cleanUrl || les.thumbnail,
    });
  }
}

export async function updateSalesCover(
  targetId: string,
  salesCoverUrl: string,
  targetType: 'module' | 'lesson' = 'module'
): Promise<void> {
  const cleanUrl = salesCoverUrl.trim();
  if (targetType === 'module') {
    const mod = liveModules.find((m) => m.id === targetId);
    if (mod) {
      saveStoredModule({ ...mod, salesCoverUrl: cleanUrl });
    }
  } else {
    const les = liveLessons.find((l) => l.id === targetId);
    if (les) {
      saveStoredLesson({ ...les, salesCoverUrl: cleanUrl });
    }
  }
}

export async function updateModuleCover(
  moduleId: string,
  moduleCoverUrl: string
): Promise<void> {
  const cleanUrl = moduleCoverUrl.trim();
  const mod = liveModules.find((m) => m.id === moduleId);
  if (mod) {
    saveStoredModule({
      ...mod,
      moduleCoverUrl: cleanUrl,
      thumbnail: cleanUrl || mod.thumbnail,
    });
  }
}

// -------------------- Manual Refresh & Backup --------------------
export async function syncWithFirestore(): Promise<void> {
  if (!db) return;
  try {
    const [lessonSnap, modSnap, prodSnap] = await Promise.allSettled([
      getDocs(collection(db, 'lessons')),
      getDocs(collection(db, 'modules')),
      getDocs(collection(db, 'products')),
    ]);

    if (lessonSnap.status === 'fulfilled' && !lessonSnap.value.empty) {
      const remoteLessons: Lesson[] = lessonSnap.value.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      if (remoteLessons.length > 0) {
        remoteLessons.sort((a, b) => (a.order || 0) - (b.order || 0));
        liveLessons = remoteLessons;
        safeSetItem(KEYS.LESSONS, JSON.stringify(remoteLessons));
      }
    }

    if (modSnap.status === 'fulfilled' && !modSnap.value.empty) {
      const remoteMods: Module[] = modSnap.value.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      if (remoteMods.length > 0) {
        remoteMods.sort((a, b) => (a.order || 0) - (b.order || 0));
        liveModules = remoteMods;
        safeSetItem(KEYS.MODULES, JSON.stringify(remoteMods));
      }
    }

    if (prodSnap.status === 'fulfilled' && !prodSnap.value.empty) {
      const remoteProds: Product[] = prodSnap.value.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      if (remoteProds.length > 0) {
        liveProducts = remoteProds;
        safeSetItem(KEYS.PRODUCTS, JSON.stringify(remoteProds));
      }
    }

    notifyListeners();
  } catch (e) {
    console.warn('Firestore manual sync notice:', e);
  }
}

export function resetCatalogToDefaults(): void {
  liveCourse = defaultCourse;
  liveModules = defaultModules;
  liveLessons = defaultLessons;
  liveProducts = defaultProducts;
  safeSetItem(KEYS.COURSE, JSON.stringify(defaultCourse));
  safeSetItem(KEYS.MODULES, JSON.stringify(defaultModules));
  safeSetItem(KEYS.LESSONS, JSON.stringify(defaultLessons));
  safeSetItem(KEYS.PRODUCTS, JSON.stringify(defaultProducts));
  notifyListeners();
}

export function exportBackupJSON(): string {
  const data = {
    course: getStoredCourse(),
    modules: getStoredModules(),
    lessons: getStoredLessons(),
    products: getStoredProducts(),
    exportedAt: new Date().toISOString(),
    version: '3.0',
  };
  return JSON.stringify(data, null, 2);
}

export function importBackupJSON(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data.modules && Array.isArray(data.modules)) {
      liveModules = data.modules;
      safeSetItem(KEYS.MODULES, JSON.stringify(data.modules));
    }
    if (data.lessons && Array.isArray(data.lessons)) {
      liveLessons = data.lessons;
      safeSetItem(KEYS.LESSONS, JSON.stringify(data.lessons));
    }
    if (data.course) {
      liveCourse = data.course;
      safeSetItem(KEYS.COURSE, JSON.stringify(data.course));
    }
    if (data.products && Array.isArray(data.products)) {
      liveProducts = data.products;
      safeSetItem(KEYS.PRODUCTS, JSON.stringify(data.products));
    }
    notifyListeners();
    return true;
  } catch (e) {
    console.error('Failed to import backup:', e);
    return false;
  }
}
