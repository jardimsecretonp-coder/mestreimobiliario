import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, sanitizeForFirestore, handleFirestoreError, OperationType } from './firebase';

import IMG_HERO from '../assets/images/hero_architecture_estate_1798597066642.jpg';
import IMG_ADVISORY from '../assets/images/editorial_negotiation_table_1798597065851.jpg';
import IMG_MOD_RESIDENCE from '../assets/images/module_luxury_residence_1798597065805.jpg';
import IMG_MOD_TOWER from '../assets/images/module_urban_skyline_1798597066367.jpg';
import IMG_MOD_VILLA from '../assets/images/module_private_villa_1798597066883.jpg';
import IMG_MOD_BLUEPRINT from '../assets/images/module_blueprint_study_1798597067177.jpg';

const DB_NAME = 'LandingPageDB';
const STORE_NAME = 'assets';

export const DEFAULT_INSTRUCTOR_PHOTO =
  '/assets/aistudio/SaveClip.App_773209358_17897075637571993_6776315997914122731_n_118ca060.jpg';

export const DEFAULT_LANDING_IMAGES = {
  hero: IMG_HERO,
  advisory: IMG_ADVISORY,
  residence: IMG_MOD_RESIDENCE,
  tower: IMG_MOD_TOWER,
  villa: IMG_MOD_VILLA,
  blueprint: IMG_MOD_BLUEPRINT,
  instructor: DEFAULT_INSTRUCTOR_PHOTO,
};

// Map any legacy dev-only /src/assets/images/... paths saved in Firestore/localStorage to bundled Vite URLs
const LEGACY_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_architecture_estate_1798597066642.jpg': IMG_HERO,
  '/src/assets/images/editorial_negotiation_table_1798597065851.jpg': IMG_ADVISORY,
  '/src/assets/images/module_luxury_residence_1798597065805.jpg': IMG_MOD_RESIDENCE,
  '/src/assets/images/module_urban_skyline_1798597066367.jpg': IMG_MOD_TOWER,
  '/src/assets/images/module_private_villa_1798597066883.jpg': IMG_MOD_VILLA,
  '/src/assets/images/module_blueprint_study_1798597067177.jpg': IMG_MOD_BLUEPRINT,
};

const normalizeAssetPath = (url?: string): string | undefined => {
  if (!url) return url;
  return LEGACY_ASSET_MAP[url] || url;
};

// Initialize IndexedDB
export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e) => {
      const idb = (e.target as IDBOpenDBRequest).result;
      if (!idb.objectStoreNames.contains(STORE_NAME)) {
        idb.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// Interface for Landing Page texts & media
export interface LandingTexts {
  heroImageUrl?: string;
  heroLeadTitle?: string;
  heroLeadSubtitle?: string;
  heroTitle: string;
  heroSubtitle: string;
  priceDe: string;
  pricePor: string;
  priceAvista: string;
  ctaText: string;
  videoBackgroundUrl: string;
  vslVideoUrl: string;
  vslCoverUrl?: string;
  moduleCovers?: Record<string, string>;
  feature1CoverUrl?: string;
  feature2CoverUrl?: string;
  feature3CoverUrl?: string;
  scrollVideoUrl?: string;
  storeEnabled?: boolean;
  instructorName?: string;
  instructorTitle?: string;
  instructorBio?: string;
  instructorBio2?: string;
  instructorPhotoUrl?: string;
  instructorStat1Number?: string;
  instructorStat1Label?: string;
  instructorStat2Number?: string;
  instructorStat2Label?: string;
}

export const defaultTexts: LandingTexts = {
  heroImageUrl: IMG_HERO,
  heroLeadTitle: "Pare de depender da sorte. Domine o método completo da corretagem de alto padrão.",
  heroLeadSubtitle: "Da captação com exclusividade à assinatura em cartório: um treinamento prático para corretores que querem previsibilidade comercial, autoridade nas visitas e fechamentos consistentes.",
  heroTitle: "Um método validado em campo — estruturado para a rotina real do corretor.",
  heroSubtitle: "Aulas diretas em alta definição, roteiros aplicáveis imediatamente e organização por etapa da venda para você evoluir sem perder tempo com teoria vazia.",
  priceDe: "De R$ 997,00",
  pricePor: "R$ 29,70",
  priceAvista: "ou R$ 297,00 à vista",
  ctaText: "Garantir minha matrícula",
  videoBackgroundUrl: "",
  vslVideoUrl: "",
  vslCoverUrl: IMG_ADVISORY,
  moduleCovers: {
    "m1": IMG_MOD_BLUEPRINT,
    "mod-1": IMG_MOD_BLUEPRINT,
    "m2": IMG_MOD_TOWER,
    "mod-2": IMG_MOD_TOWER,
    "m3": IMG_ADVISORY,
    "mod-3": IMG_ADVISORY,
    "m4": IMG_MOD_RESIDENCE,
    "mod-4": IMG_MOD_RESIDENCE,
    "m5": IMG_MOD_VILLA,
    "mod-5": IMG_MOD_VILLA,
    "m6": IMG_MOD_BLUEPRINT,
    "mod-6": IMG_MOD_BLUEPRINT,
    "m7": IMG_MOD_TOWER,
    "mod-7": IMG_MOD_TOWER,
    "m8": IMG_MOD_RESIDENCE,
    "mod-8": IMG_MOD_RESIDENCE,
    "m9": IMG_MOD_VILLA,
    "mod-9": IMG_MOD_VILLA
  },
  feature1CoverUrl: "",
  feature2CoverUrl: "",
  feature3CoverUrl: "",
  scrollVideoUrl: "",
  storeEnabled: true,
  instructorName: "William Balduino",
  instructorTitle: "Mentor e Especialista Imobiliário",
  instructorBio: "Especialista em vendas imobiliárias de médio e alto padrão e formação de corretores. Com mais de uma década de atuação direta em campo, William Balduino consolidou uma metodologia clara para estruturar a prospecção, elevar a qualidade do atendimento e dar previsibilidade ao fechamento de contratos.",
  instructorBio2: "No Mestre Alto Padrão, compartilha os processos reais utilizados no dia a dia de negociações complexas: desde a captação com exclusividade até a segurança documental e fidelização da carteira de clientes.",
  instructorPhotoUrl: DEFAULT_INSTRUCTOR_PHOTO,
  instructorStat1Number: "+10 anos",
  instructorStat1Label: "de atuação prática no mercado imobiliário",
  instructorStat2Number: "9 módulos",
  instructorStat2Label: "do atendimento inicial à assinatura em cartório"
};

const replaceLegacyBrand = (val?: string): string | undefined => {
  if (typeof val !== 'string') return val;
  return val
    .replace(/Mestre Imobili[aá]rio/gi, 'Mestre Alto Padrão')
    .replace(/Mestre Abelheiro/gi, 'Mestre Alto Padrão')
    .replace(/mestreimobiliario\.com\.br/gi, 'mestrealtopadrao.com.br')
    .replace(/mestreabelheiro\.com\.br/gi, 'mestrealtopadrao.com.br');
};

export const sanitizeLandingTexts = (texts?: Partial<LandingTexts> | null): LandingTexts => {
  if (!texts) return defaultTexts;

  let heroImg = normalizeAssetPath(texts.heroImageUrl) || defaultTexts.heroImageUrl;
  if (heroImg && heroImg.includes('unsplash.com')) {
    heroImg = defaultTexts.heroImageUrl;
  }

  let photo: string = (normalizeAssetPath(texts.instructorPhotoUrl) || defaultTexts.instructorPhotoUrl || '') as string;
  if (photo && (photo.includes('unsplash.com') || photo.includes('image_518bd629') || photo.includes('image_a458c131'))) {
    photo = (defaultTexts.instructorPhotoUrl || '') as string;
  }

  let vslCover = normalizeAssetPath(texts.vslCoverUrl) || defaultTexts.vslCoverUrl;
  if (vslCover && vslCover.includes('unsplash.com')) {
    vslCover = defaultTexts.vslCoverUrl;
  }

  const sanitizedModuleCovers: Record<string, string> = { ...(defaultTexts.moduleCovers || {}) };
  if (texts.moduleCovers) {
    for (const [k, v] of Object.entries(texts.moduleCovers)) {
      const normalized = normalizeAssetPath(v);
      if (normalized && !normalized.includes('unsplash.com')) {
        sanitizedModuleCovers[k] = normalized;
      }
    }
  }

  const merged: LandingTexts = {
    ...defaultTexts,
    ...texts,
    heroImageUrl: heroImg,
    vslCoverUrl: vslCover,
    feature1CoverUrl: normalizeAssetPath(texts.feature1CoverUrl) || '',
    feature2CoverUrl: normalizeAssetPath(texts.feature2CoverUrl) || '',
    feature3CoverUrl: normalizeAssetPath(texts.feature3CoverUrl) || '',
    instructorPhotoUrl: photo,
    moduleCovers: sanitizedModuleCovers,
    storeEnabled: texts.storeEnabled !== false
  };

  merged.heroLeadTitle = replaceLegacyBrand(merged.heroLeadTitle);
  merged.heroLeadSubtitle = replaceLegacyBrand(merged.heroLeadSubtitle);
  merged.heroTitle = replaceLegacyBrand(merged.heroTitle) || defaultTexts.heroTitle;
  merged.heroSubtitle = replaceLegacyBrand(merged.heroSubtitle) || defaultTexts.heroSubtitle;
  merged.ctaText = replaceLegacyBrand(merged.ctaText) || defaultTexts.ctaText;
  merged.instructorBio = replaceLegacyBrand(merged.instructorBio);
  merged.instructorBio2 = replaceLegacyBrand(merged.instructorBio2);
  merged.instructorTitle = replaceLegacyBrand(merged.instructorTitle);

  return merged;
};

if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const cached = localStorage.getItem('landingTexts');
    if (cached) {
      const parsed = JSON.parse(cached);
      const cleaned = sanitizeLandingTexts(parsed);
      localStorage.setItem('landingTexts', JSON.stringify(cleaned));
    }
  } catch {}
}

// Save texts to localStorage + Firestore (config/main)
export const saveTexts = async (texts: LandingTexts): Promise<LandingTexts> => {
  const clean = sanitizeLandingTexts(texts);

  // Instant local sync across tabs
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('landingTexts', JSON.stringify(clean));
      window.dispatchEvent(new CustomEvent('landingTextsChanged', { detail: clean }));
    } catch {}
  }

  // Persist to Firestore so all visitors/devices immediately receive updates
  try {
    const payload = sanitizeForFirestore({
      ...clean,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(doc(db, 'config', 'main'), payload, { merge: true });
    return clean;
  } catch (firestoreErr) {
    handleFirestoreError(firestoreErr, OperationType.WRITE, 'config/main');
  }
};

// Get texts from localStorage (for instant initial render)
export const getTexts = (): LandingTexts => {
  if (typeof window === 'undefined') return defaultTexts;
  const stored = localStorage.getItem('landingTexts');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return sanitizeLandingTexts(parsed);
    } catch {
      return defaultTexts;
    }
  }
  return defaultTexts;
};

// Fetch from Firestore
export const fetchTexts = async (): Promise<LandingTexts> => {
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return getTexts();
    }
    const docRef = doc(db, 'config', 'main');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data() as LandingTexts;
      const sanitized = sanitizeLandingTexts(data);
      if (typeof window !== 'undefined') {
        localStorage.setItem('landingTexts', JSON.stringify(sanitized));
      }
      return sanitized;
    }
  } catch (e: any) {
    if (!e?.message?.includes('offline')) {
      console.warn('Failed to fetch config/main from Firestore:', e);
    }
  }
  return getTexts();
};

export const subscribeToTexts = (callback: (texts: LandingTexts) => void) => {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === 'landingTexts' && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        callback(sanitizeLandingTexts(parsed));
      } catch {}
    }
  };

  const customHandler = (e: CustomEvent) => {
    if (e.detail) {
      callback(sanitizeLandingTexts(e.detail));
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
    window.addEventListener('landingTextsChanged', customHandler as EventListener);
  }

  const unsubscribeFirestore = onSnapshot(
    doc(db, 'config', 'main'),
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as LandingTexts;
        const sanitized = sanitizeLandingTexts(data);
        if (typeof window !== 'undefined') {
          localStorage.setItem('landingTexts', JSON.stringify(sanitized));
        }
        callback(sanitized);
      }
    },
    (error) => {
      console.warn('Firestore config/main subscription error:', error?.message);
    }
  );

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('landingTextsChanged', customHandler as EventListener);
    }
    unsubscribeFirestore();
  };
};
