import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, sanitizeForFirestore } from './firebase';
import { compressBase64Image, convertBase64ToServerUrlOrCompress } from './uploadService';

// Imagens padrão de alta resolução
import defaultMeliponiculturaCover from '../assets/images/meliponicultura_portal_1793103647271.jpg';
import defaultProdutosAbelhasCover from '../assets/images/produtos_abelhas_portal_1793103659851.jpg';

export interface HeroSlide {
  id: string | number;
  tag: string;
  title: string;
  subtitle: string;
  buttonText: string;
  targetArea: 'todas' | 'meliponicultura' | 'produtos_abelhas' | 'ofertas';
  bgImage: string;
}

export interface EntranceCard {
  title: string;
  description: string;
  buttonText: string;
  tag: string;
  image: string;
}

export interface StoreVisualSettings {
  promoBarEnabled: boolean;
  promoBarText: string;
  heroSlides: HeroSlide[];
  cardMeliponicultura: EntranceCard;
  cardProdutosAbelhas: EntranceCard;
  updatedAt?: string;
}

export const WATERMELON_IMAGE_FRAGMENT = 'photo-1587049352846-4a222e784d38';
export const HONEY_DEFAULT_COVER = 'https://images.unsplash.com/photo-1587593655182-95f7004fcd2d?auto=format&fit=crop&w=1920&q=85';

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    tag: 'É ótimo para você, é ótimo para a natureza',
    title: 'Muito mais que mel.',
    subtitle: 'Tudo para quem cria e para quem aprecia as abelhas sem ferrão.',
    buttonText: 'Explorar loja oficial',
    targetArea: 'todas',
    bgImage: HONEY_DEFAULT_COVER,
  },
  {
    id: 'slide-2',
    tag: 'Manejo Sustentável & Tradição',
    title: 'Para quem cria abelhas sem ferrão.',
    subtitle: 'Materiais, caixas racionais, atrativos puros e acessórios para cuidar das suas colônias.',
    buttonText: 'Ver loja',
    targetArea: 'meliponicultura',
    bgImage: 'https://images.unsplash.com/photo-1473081556163-2a17de81fc97?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'slide-3',
    tag: 'Riquezas da Biodiversidade Nativa',
    title: 'Sabores, Méis & Própolis Pura.',
    subtitle: 'Descubra a pureza e os aromas florais das espécies nativas brasileiras.',
    buttonText: 'Conhecer produtos das abelhas',
    targetArea: 'produtos_abelhas',
    bgImage: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=1920&q=85',
  }
];

export const DEFAULT_STORE_VISUAL_SETTINGS: StoreVisualSettings = {
  promoBarEnabled: true,
  promoBarText: 'CUPOM DE PRIMEIRA COMPRA • ABELHA10',
  heroSlides: DEFAULT_HERO_SLIDES,
  cardMeliponicultura: {
    title: 'Para quem cria abelhas',
    description: 'Materiais, ferramentas, atrativos e acessórios para cuidar das suas colônias de abelhas sem ferrão.',
    buttonText: 'Explorar materiais',
    tag: 'Meliponicultura',
    image: defaultMeliponiculturaCover,
  },
  cardProdutosAbelhas: {
    title: 'Para quem ama produtos das abelhas',
    description: 'Descubra méis, própolis e outros produtos derivados das abelhas.',
    buttonText: 'Conhecer produtos',
    tag: 'Produtos das Abelhas',
    image: defaultProdutosAbelhasCover,
  }
};

const STORAGE_KEY = 'mestre_abelheiro_store_visual';
const FIRESTORE_MAIN_DOC = ['config', 'store_visual'] as const;
const FIRESTORE_SLIDES_DOC = ['config', 'store_visual_slides'] as const;

/**
 * Remove qualquer resquício da imagem legada de melancia e assegura os botões e áreas de navegação configurados
 */
export function sanitizeHeroSlides(slides?: HeroSlide[] | null): HeroSlide[] {
  if (!Array.isArray(slides) || slides.length === 0) return DEFAULT_HERO_SLIDES;
  return slides.map((slide, idx) => {
    const defaultSlide = DEFAULT_HERO_SLIDES[idx] || DEFAULT_HERO_SLIDES[0];
    const fallbackImage = defaultSlide?.bgImage || HONEY_DEFAULT_COVER;
    const cleanImage = (!slide.bgImage || slide.bgImage.includes(WATERMELON_IMAGE_FRAGMENT))
      ? fallbackImage
      : slide.bgImage;

    // Harmonização exata dos botões e direcionamentos conforme solicitado pelo usuário:
    // 1ª imagem: "Explorar loja oficial" -> vai para a loja geral (todas)
    // 2ª imagem: "Ver loja" -> direciona para o filtro de meliponicultores (meliponicultura)
    // 3ª imagem: "Conhecer produtos das abelhas" -> direciona para o filtro de produtos das abelhas (produtos_abelhas)
    let buttonText = slide.buttonText;
    let targetArea = slide.targetArea;

    if (idx === 0 || slide.title?.toLowerCase().includes('muito mais que mel')) {
      buttonText = 'Explorar loja oficial';
      targetArea = 'todas';
    } else if (idx === 1 || slide.title?.toLowerCase().includes('cria abelhas')) {
      buttonText = 'Ver loja';
      targetArea = 'meliponicultura';
    } else if (idx === 2 || idx === slides.length - 1 || slide.title?.toLowerCase().includes('sabores') || slide.title?.toLowerCase().includes('própolis') || slide.title?.toLowerCase().includes('produtos das abelhas')) {
      buttonText = 'Conhecer produtos das abelhas';
      targetArea = 'produtos_abelhas';
    }

    return {
      ...slide,
      buttonText: buttonText || defaultSlide.buttonText,
      targetArea: targetArea || defaultSlide.targetArea,
      bgImage: cleanImage
    };
  });
}

/**
 * Lê as configurações salvas em cache local para renderização instantânea
 */
export function getStoredStoreVisualSettings(): StoreVisualSettings {
  if (typeof window === 'undefined') return DEFAULT_STORE_VISUAL_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_VISUAL_SETTINGS;
    const parsed = JSON.parse(raw);
    const cleanedSlides = sanitizeHeroSlides(parsed.heroSlides);
    const settings: StoreVisualSettings = {
      ...DEFAULT_STORE_VISUAL_SETTINGS,
      ...parsed,
      cardMeliponicultura: {
        ...DEFAULT_STORE_VISUAL_SETTINGS.cardMeliponicultura,
        ...(parsed.cardMeliponicultura || {})
      },
      cardProdutosAbelhas: {
        ...DEFAULT_STORE_VISUAL_SETTINGS.cardProdutosAbelhas,
        ...(parsed.cardProdutosAbelhas || {})
      },
      heroSlides: cleanedSlides
    };

    // Limpar imediatamente o localStorage se continha a foto legada da melancia
    if (raw.includes(WATERMELON_IMAGE_FRAGMENT)) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (e) {}
    }

    return settings;
  } catch (err) {
    console.warn('Erro ao ler configurações visuais do localStorage:', err);
    return DEFAULT_STORE_VISUAL_SETTINGS;
  }
}

/**
 * Salva as configurações com conversão em URLs estáticas/compressão automática e divisão em documentos separados no Firestore.
 * Isso garante 100% de conformidade com o limite de 1 MiB do Firestore (cada documento fica em ~1-50 KB).
 */
export async function saveStoreVisualSettings(settings: StoreVisualSettings): Promise<StoreVisualSettings> {
  // 1. Otimização profunda: converte imagens pesadas Base64 em arquivos permanentes /uploads ou comprime a WebP ultraleve
  const optimizedCardMelipoImage = await convertBase64ToServerUrlOrCompress(
    settings.cardMeliponicultura.image,
    'card_meliponicultura',
    800,
    0.68
  );
  const optimizedCardProdutosImage = await convertBase64ToServerUrlOrCompress(
    settings.cardProdutosAbelhas.image,
    'card_produtos_abelhas',
    800,
    0.68
  );

  const optimizedSlides: HeroSlide[] = await Promise.all(
    settings.heroSlides.map(async (slide, idx) => ({
      ...slide,
      bgImage: await convertBase64ToServerUrlOrCompress(
        slide.bgImage,
        `hero_slide_${idx + 1}`,
        1200,
        0.70
      )
    }))
  );

  const cleanedSettings: StoreVisualSettings = {
    ...settings,
    cardMeliponicultura: {
      ...settings.cardMeliponicultura,
      image: optimizedCardMelipoImage
    },
    cardProdutosAbelhas: {
      ...settings.cardProdutosAbelhas,
      image: optimizedCardProdutosImage
    },
    heroSlides: optimizedSlides,
    updatedAt: new Date().toISOString()
  };

  // 2. Atualizar cache local imediatamente com todos os dados consolidados
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedSettings));
  } catch (e) {
    console.warn('Falha ao salvar no localStorage:', e);
  }

  // 3. Persistir no Firestore dividido em dois documentos dedicados:
  // 3. Persistir no Firestore dividido em dois documentos dedicados (sanitizados para evitar erros de undefined):
  const mainPayload = sanitizeForFirestore({
    promoBarEnabled: cleanedSettings.promoBarEnabled,
    promoBarText: cleanedSettings.promoBarText,
    cardMeliponicultura: cleanedSettings.cardMeliponicultura,
    cardProdutosAbelhas: cleanedSettings.cardProdutosAbelhas,
    updatedAt: cleanedSettings.updatedAt
  });

  const slidesPayload = sanitizeForFirestore({
    heroSlides: cleanedSettings.heroSlides,
    updatedAt: cleanedSettings.updatedAt
  });

  try {
    const mainDocRef = doc(db, FIRESTORE_MAIN_DOC[0], FIRESTORE_MAIN_DOC[1]);
    const slidesDocRef = doc(db, FIRESTORE_SLIDES_DOC[0], FIRESTORE_SLIDES_DOC[1]);

    await Promise.all([
      setDoc(mainDocRef, mainPayload),
      setDoc(slidesDocRef, slidesPayload)
    ]);
  } catch (err) {
    console.error('Falha ao salvar configurações visuais da loja no Firestore:', err);
    throw err;
  }

  return cleanedSettings;
}

/**
 * Assina atualizações em tempo real do Firestore em ambos os documentos (principal e carrossel)
 */
export function subscribeStoreVisualSettings(callback: (settings: StoreVisualSettings) => void): () => void {
  // Dispara imediatamente o valor do cache local para resposta instantânea
  callback(getStoredStoreVisualSettings());

  try {
    const mainDocRef = doc(db, FIRESTORE_MAIN_DOC[0], FIRESTORE_MAIN_DOC[1]);
    const slidesDocRef = doc(db, FIRESTORE_SLIDES_DOC[0], FIRESTORE_SLIDES_DOC[1]);

    let latestMainData: Partial<StoreVisualSettings> = {};
    let latestSlidesData: HeroSlide[] | null = null;

    const dispatchMerged = () => {
      const cached = getStoredStoreVisualSettings();
      const merged: StoreVisualSettings = {
        ...DEFAULT_STORE_VISUAL_SETTINGS,
        ...cached,
        ...latestMainData,
        cardMeliponicultura: {
          ...DEFAULT_STORE_VISUAL_SETTINGS.cardMeliponicultura,
          ...(cached.cardMeliponicultura || {}),
          ...(latestMainData.cardMeliponicultura || {})
        },
        cardProdutosAbelhas: {
          ...DEFAULT_STORE_VISUAL_SETTINGS.cardProdutosAbelhas,
          ...(cached.cardProdutosAbelhas || {}),
          ...(latestMainData.cardProdutosAbelhas || {})
        },
        heroSlides: sanitizeHeroSlides(
          (latestSlidesData && latestSlidesData.length > 0)
            ? latestSlidesData
            : (Array.isArray(latestMainData.heroSlides) && latestMainData.heroSlides.length > 0)
              ? latestMainData.heroSlides
              : (Array.isArray(cached.heroSlides) && cached.heroSlides.length > 0)
                ? cached.heroSlides
                : DEFAULT_STORE_VISUAL_SETTINGS.heroSlides
        )
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch (e) {}

      callback(merged);
    };

    const unsubMain = onSnapshot(
      mainDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          latestMainData = snapshot.data() as Partial<StoreVisualSettings>;
          dispatchMerged();
        }
      },
      (error) => {
        console.warn('Aviso: Ouvinte main visual em fallback local:', error.message);
      }
    );

    const unsubSlides = onSnapshot(
      slidesDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data && Array.isArray(data.heroSlides)) {
            latestSlidesData = data.heroSlides as HeroSlide[];
            dispatchMerged();
          }
        }
      },
      (error) => {
        console.warn('Aviso: Ouvinte slides visual em fallback local:', error.message);
      }
    );

    return () => {
      unsubMain();
      unsubSlides();
    };
  } catch (err) {
    console.warn('Erro ao inicializar ouvintes do Firestore para visual da loja:', err);
    return () => {};
  }
}
