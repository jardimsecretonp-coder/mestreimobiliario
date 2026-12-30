const DB_NAME = 'LandingPageDB';
const STORE_NAME = 'assets';

// Initialize IndexedDB
export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

// Interface for Landing Page texts
export interface LandingTexts {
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

const IMG_HERO = "/src/assets/images/hero_architecture_estate_1798597066642.jpg";
const IMG_ADVISORY = "/src/assets/images/editorial_negotiation_table_1798597065851.jpg";
const IMG_MOD_RESIDENCE = "/src/assets/images/module_luxury_residence_1798597065805.jpg";
const IMG_MOD_TOWER = "/src/assets/images/module_urban_skyline_1798597066367.jpg";
const IMG_MOD_VILLA = "/src/assets/images/module_private_villa_1798597066883.jpg";
const IMG_MOD_BLUEPRINT = "/src/assets/images/module_blueprint_study_1798597067177.jpg";

export const defaultTexts: LandingTexts = {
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
  vslCoverUrl: IMG_HERO,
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
  instructorBio2: "No Mestre Imobiliário, compartilha os processos reais utilizados no dia a dia de negociações complexas: desde a captação com exclusividade até a segurança documental e fidelização da carteira de clientes.",
  instructorPhotoUrl: "/assets/aistudio/SaveClip.App_773209358_17897075637571993_6776315997914122731_n_118ca060.jpg",
  instructorStat1Number: "+10 anos",
  instructorStat1Label: "de atuação prática no mercado imobiliário",
  instructorStat2Number: "9 módulos",
  instructorStat2Label: "do atendimento inicial à assinatura em cartório"
};

export const sanitizeLandingTexts = (texts?: Partial<LandingTexts> | null): LandingTexts => {
  if (!texts) return defaultTexts;

  let photo: string = (texts.instructorPhotoUrl || defaultTexts.instructorPhotoUrl || '') as string;
  if (photo && (photo.includes('unsplash.com') || photo.includes('image_518bd629') || photo.includes('image_a458c131'))) {
    photo = (defaultTexts.instructorPhotoUrl || '') as string;
  }

  let vslCover = texts.vslCoverUrl || defaultTexts.vslCoverUrl;
  if (vslCover && vslCover.includes('unsplash.com')) {
    vslCover = defaultTexts.vslCoverUrl;
  }

  const sanitizedModuleCovers: Record<string, string> = { ...(defaultTexts.moduleCovers || {}) };
  if (texts.moduleCovers) {
    for (const [k, v] of Object.entries(texts.moduleCovers)) {
      if (v && !v.includes('unsplash.com')) {
        sanitizedModuleCovers[k] = v;
      }
    }
  }

  return {
    ...defaultTexts,
    ...texts,
    vslCoverUrl: vslCover,
    instructorPhotoUrl: photo,
    moduleCovers: sanitizedModuleCovers,
    storeEnabled: texts.storeEnabled !== false
  };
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

// Save texts to Firestore
export const saveTexts = async (texts: LandingTexts) => {
  try {
    const clean = sanitizeLandingTexts(texts);
    // Always save locally first for instant persistence and offline support
    localStorage.setItem('landingTexts', JSON.stringify(clean));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('landingTextsChanged', { detail: clean }));
    }

    try {
      await setDoc(doc(db, 'config', 'main'), clean);
    } catch(firestoreErr) {
      console.warn('Firestore write offline/error (saved locally):', firestoreErr);
    }
  } catch(e) {
    console.error('Failed to save texts', e);
    throw e;
  }
};

// Get texts from localStorage (for instant initial render)
export const getTexts = (): LandingTexts => {
  const stored = localStorage.getItem('landingTexts');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return sanitizeLandingTexts(parsed);
    } catch (e) {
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
      localStorage.setItem('landingTexts', JSON.stringify(sanitized));
      return sanitized;
    }
  } catch (e: any) {
    if (!e?.message?.includes('offline')) {
      console.warn('Failed to fetch from Firestore', e);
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
        localStorage.setItem('landingTexts', JSON.stringify(sanitized));
        callback(sanitized);
      }
    },
    (error) => {
      console.warn('Firestore subscription offline/error fallback:', error?.message);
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
