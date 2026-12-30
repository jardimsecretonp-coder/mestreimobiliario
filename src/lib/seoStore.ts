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
  title: 'Mestre Alto Padrão — Formação Executiva para Corretores de Imóveis',
  description:
    'Formação prática em prospecção estruturada, negociação consultiva, atendimento de alto padrão e gestão de carteira para corretores de imóveis.',
  keywords:
    'mestre alto padrão, mestrealtopadrao, corretor de imóveis alto padrão, curso para corretores, vendas imobiliárias, captação de imóveis com exclusividade, fechamento imobiliário',
  canonicalUrl: 'https://www.mestrealtopadrao.com.br/',
  googleSiteVerification: '3qitgjKAIF2wV4K8mKl89LgBG9r5HFhFWB4QK8-6Ldk',
  ogImage: '/src/assets/images/hero_architecture_estate_1798597066642.jpg',
};

function sanitizeSeoConfig(raw?: Partial<SeoConfig> | null): SeoConfig {
  if (!raw) return DEFAULT_SEO_CONFIG;
  const legacyText = `${raw.title || ''} ${raw.description || ''} ${raw.canonicalUrl || ''}`.toLowerCase();
  const isLegacyBrand =
    legacyText.includes('abelheiro') ||
    legacyText.includes('melipon') ||
    legacyText.includes('mestre imobili') ||
    legacyText.includes('mestreimobili');

  if (isLegacyBrand) {
    return {
      ...DEFAULT_SEO_CONFIG,
      googleSiteVerification: raw.googleSiteVerification || DEFAULT_SEO_CONFIG.googleSiteVerification,
    };
  }

  return {
    ...DEFAULT_SEO_CONFIG,
    ...raw,
    canonicalUrl:
      raw.canonicalUrl && !raw.canonicalUrl.includes('mestreabelheiro') && !raw.canonicalUrl.includes('mestreimobiliario')
        ? raw.canonicalUrl
        : DEFAULT_SEO_CONFIG.canonicalUrl,
    ogImage:
      raw.ogImage && !raw.ogImage.includes('unsplash.com')
        ? raw.ogImage
        : DEFAULT_SEO_CONFIG.ogImage,
  };
}

export function getStoredSeoConfig(): SeoConfig {
  if (typeof window === 'undefined') return DEFAULT_SEO_CONFIG;
  const stored = localStorage.getItem('seo_config');
  if (stored) {
    try {
      return sanitizeSeoConfig(JSON.parse(stored));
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
      const merged = sanitizeSeoConfig(data);
      localStorage.setItem('seo_config', JSON.stringify(merged));
      applySeoToDocument(merged);
      return merged;
    }
  } catch {
    // Non-blocking firestore read
  }

  applySeoToDocument(local);
  return local;
}

export async function saveSeoConfig(config: Partial<SeoConfig>): Promise<SeoConfig> {
  const current = getStoredSeoConfig();
  const updated: SeoConfig = sanitizeSeoConfig({ ...current, ...config });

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
  setMeta('og:url', config.canonicalUrl, true);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && config.canonicalUrl) {
    canonical.setAttribute('href', config.canonicalUrl);
  }

  if (config.ogImage) {
    setMeta('og:image', config.ogImage, true);
    setMeta('twitter:image', config.ogImage);
  }

  if (config.googleSiteVerification) {
    let cleanCode = config.googleSiteVerification.trim();
    const match = cleanCode.match(/content=["']([^"']+)["']/);
    if (match) {
      cleanCode = match[1];
    }
    setMeta('google-site-verification', cleanCode);
  }
}
