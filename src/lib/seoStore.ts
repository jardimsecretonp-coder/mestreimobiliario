import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  googleSiteVerification?: string;
  ogImage?: string;
}

export const DEFAULT_SEO_CONFIG: SeoConfig = {
  title: 'Curso de Meliponicultura | Mestre Abelheiro - Criação de Abelhas Sem Ferrão',
  description: 'Aprenda do zero como criar abelhas sem ferrão (Jataí, Mandaçaia e Uruçu). Curso completo de meliponicultura prática, caixas INPA, divisão de enxames e colheita de mel puro com certificado.',
  keywords: 'meliponicultura, curso de meliponicultura, curso abelhas sem ferrão, como criar abelhas sem ferrão, abelha jataí, abelha mandaçaia, abelha uruçu amarela, caixa inpa, meliponário, mestre abelheiro, apicultura sem ferrão, criar abelhas em casa, mel de jataí',
  canonicalUrl: 'https://www.mestreabelheiro.com.br/',
  googleSiteVerification: '3qitgjKAIF2wV4K8mKl89LgBG9r5HFhFWB4QK8-6Ldk',
  ogImage: 'https://images.unsplash.com/photo-1587593655182-95f7004fcd2d?auto=format&fit=crop&w=1200&h=630&q=80',
};

export function getStoredSeoConfig(): SeoConfig {
  if (typeof window === 'undefined') return DEFAULT_SEO_CONFIG;
  const stored = localStorage.getItem('seo_config');
  if (stored) {
    try {
      return { ...DEFAULT_SEO_CONFIG, ...JSON.parse(stored) };
    } catch {}
  }
  return DEFAULT_SEO_CONFIG;
}

export async function fetchSeoConfig(): Promise<SeoConfig> {
  const local = getStoredSeoConfig();
  if (typeof window === 'undefined') return local;

  try {
    const snap = await getDoc(doc(db, 'settings', 'seo'));
    if (snap.exists()) {
      const data = snap.data() as Partial<SeoConfig>;
      const merged = { ...DEFAULT_SEO_CONFIG, ...data };
      localStorage.setItem('seo_config', JSON.stringify(merged));
      applySeoToDocument(merged);
      return merged;
    }
  } catch (e) {
    // Non-blocking firestore read
  }

  applySeoToDocument(local);
  return local;
}

export async function saveSeoConfig(config: Partial<SeoConfig>): Promise<SeoConfig> {
  const current = getStoredSeoConfig();
  const updated: SeoConfig = { ...current, ...config };

  if (typeof window !== 'undefined') {
    localStorage.setItem('seo_config', JSON.stringify(updated));
    applySeoToDocument(updated);
  }

  try {
    await setDoc(doc(db, 'settings', 'seo'), updated, { merge: true });
  } catch (e) {
    console.warn('Erro ao salvar SEO no Firestore:', e);
  }

  return updated;
}

export function applySeoToDocument(config: SeoConfig) {
  if (typeof document === 'undefined') return;

  if (config.title) {
    document.title = config.title;
  }

  // Update or create meta tags
  const setMeta = (name: string, content: string, isProperty = false) => {
    if (!content) return;
    const attr = isProperty ? 'property' : 'name';
    let el = document.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('description', config.description);
  setMeta('keywords', config.keywords);
  setMeta('og:title', config.title, true);
  setMeta('og:description', config.description, true);

  if (config.ogImage) {
    setMeta('og:image', config.ogImage, true);
    setMeta('twitter:image', config.ogImage);
  }

  if (config.googleSiteVerification) {
    let cleanCode = config.googleSiteVerification.trim();
    // In case the user pasted the entire <meta ... content="xyz"> tag
    const match = cleanCode.match(/content=["']([^"']+)["']/);
    if (match) {
      cleanCode = match[1];
    }
    setMeta('google-site-verification', cleanCode);
  }
}
