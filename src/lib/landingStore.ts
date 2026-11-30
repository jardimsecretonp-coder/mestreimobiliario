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

export const defaultTexts: LandingTexts = {
  heroLeadTitle: "O Método Definitivo para Corretores de Alta Performance",
  heroLeadSubtitle: "Domine a prospecção ativa, técnicas avançadas de negociação, fechamento de alto padrão e venda de imóveis com consistência.",
  heroTitle: "Aprenda como você assiste às suas séries favoritas.",
  heroSubtitle: "Você entra, escolhe uma aula e continua exatamente de onde parou.",
  priceDe: "De R$ 997,00",
  pricePor: "R$ 29,70",
  priceAvista: "ou R$ 297,00 à vista",
  ctaText: "QUERO SER UM MESTRE IMOBILIÁRIO",
  videoBackgroundUrl: "",
  vslVideoUrl: "",
  vslCoverUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80",
  moduleCovers: {
    "m1": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    "mod-1": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    "m2": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
    "mod-2": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
    "m3": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    "mod-3": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    "m4": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    "mod-4": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    "m5": "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    "mod-5": "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    "m6": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
    "mod-6": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
    "m7": "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    "mod-7": "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    "m8": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    "mod-8": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    "m9": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    "mod-9": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80"
  },
  feature1CoverUrl: "",
  feature2CoverUrl: "",
  feature3CoverUrl: "",
  scrollVideoUrl: "",
  storeEnabled: true,
  instructorName: "William Balduino",
  instructorTitle: "Mentor Oficial",
  instructorBio: "Especialista em vendas imobiliárias de alto padrão e formação de corretores de alta performance. Com anos de experiência prática no mercado imobiliário, William Balduino desenvolveu o método definitivo para transformar corretores iniciantes e experientes em verdadeiras máquinas de fechamento.",
  instructorBio2: "Sua missão com o Mestre Imobiliário é revelar os segredos da prospecção ativa, contorno de objeções intransigentes e construção de uma carteira de clientes altamente lucrativa.",
  instructorPhotoUrl: "/assets/aistudio/SaveClip.App_773209358_17897075637571993_6776315997914122731_n_118ca060.jpg",
  instructorStat1Number: "+10 Anos",
  instructorStat1Label: "De experiência no mercado imobiliário",
  instructorStat2Number: "Milhares",
  instructorStat2Label: "De corretores capacitados em todo o Brasil"
};

export const sanitizeLandingTexts = (texts?: Partial<LandingTexts> | null): LandingTexts => {
  if (!texts) return defaultTexts;

  let photo: string = (texts.instructorPhotoUrl || defaultTexts.instructorPhotoUrl || '') as string;
  if (photo && (photo.includes('unsplash.com') || photo.includes('image_518bd629') || photo.includes('image_a458c131'))) {
    photo = (defaultTexts.instructorPhotoUrl || '') as string;
  }

  return {
    ...defaultTexts,
    ...texts,
    vslCoverUrl: texts.vslCoverUrl || defaultTexts.vslCoverUrl,
    instructorPhotoUrl: photo,
    moduleCovers: {
      ...defaultTexts.moduleCovers,
      ...(texts.moduleCovers || {})
    },
    storeEnabled: texts.storeEnabled !== false
  };
};

if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const cached = localStorage.getItem('landingTexts');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed.instructorPhotoUrl && (parsed.instructorPhotoUrl.includes('image_518bd629') || parsed.instructorPhotoUrl.includes('image_a458c131') || parsed.instructorPhotoUrl.includes('unsplash.com'))) {
        parsed.instructorPhotoUrl = defaultTexts.instructorPhotoUrl;
        localStorage.setItem('landingTexts', JSON.stringify(parsed));
      }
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
