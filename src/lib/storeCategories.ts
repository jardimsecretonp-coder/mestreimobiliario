export type StoreAreaId = 'meliponicultura' | 'produtos_abelhas' | 'ambas';

export interface StoreAreaConfig {
  id: 'meliponicultura' | 'produtos_abelhas';
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  path: string;
}

export const STORE_AREAS: Record<'meliponicultura' | 'produtos_abelhas', StoreAreaConfig> = {
  meliponicultura: {
    id: 'meliponicultura',
    title: 'Para quem cria abelhas',
    badge: 'Meliponicultura Prática',
    subtitle: 'Materiais, ferramentas, atrativos e acessórios para cuidar das suas colônias de abelhas sem ferrão.',
    description: 'Encontre tudo para o manejo diário, multiplicação, alimentação e preservação das suas abelhas nativas.',
    path: '/loja/meliponicultura'
  },
  produtos_abelhas: {
    id: 'produtos_abelhas',
    title: 'Para quem ama produtos das abelhas',
    badge: 'Produtos das Abelhas',
    subtitle: 'Descubra méis, própolis e outros produtos derivados das abelhas sem ferrão.',
    description: 'Sabores únicos, aromas da flora nativa e as riquezas naturais produzidas pelas abelhas sem ferrão.',
    path: '/loja/produtos-das-abelhas'
  }
};

export const MELIPONICULTURA_CATEGORIES = [
  'Manejo',
  'Atrativos',
  'Alimentação',
  'Caixas e acessórios',
  'Captura e divisão de enxames',
  'Higiene e manutenção',
  'Kits para meliponicultura'
] as const;

export const PRODUTOS_ABELHAS_CATEGORIES = [
  'Méis',
  'Própolis',
  'Derivados das abelhas',
  'Kits e presentes'
] as const;

export function getCategoriesByArea(area?: StoreAreaId): string[] {
  if (area === 'meliponicultura') {
    return [...MELIPONICULTURA_CATEGORIES];
  }
  if (area === 'produtos_abelhas') {
    return [...PRODUTOS_ABELHAS_CATEGORIES];
  }
  // Se ambas ou indefinido, retorna todas combinadas sem duplicatas
  return Array.from(new Set([...MELIPONICULTURA_CATEGORIES, ...PRODUTOS_ABELHAS_CATEGORIES]));
}

export function doesProductBelongToArea(
  product: { storeArea?: StoreAreaId; category?: string; categories?: string[] },
  targetArea: 'meliponicultura' | 'produtos_abelhas'
): boolean {
  // 1. Se tem storeArea explícita:
  if (product.storeArea === 'ambas') return true;
  if (product.storeArea === targetArea) return true;
  if (product.storeArea && product.storeArea !== targetArea) return false;

  // 2. Fallback inteligente baseado no nome da categoria cadastrada
  const cat = (product.category || '').toLowerCase().trim();
  const allCats = (product.categories || []).map(c => c.toLowerCase().trim());
  const checkList = [cat, ...allCats];

  if (targetArea === 'produtos_abelhas') {
    const beeKeywords = ['mel', 'méis', 'própolis', 'propolis', 'derivado', 'consumo', 'alimentar', 'cera pura'];
    return checkList.some(c => 
      PRODUTOS_ABELHAS_CATEGORIES.some(pc => pc.toLowerCase() === c) ||
      beeKeywords.some(k => c.includes(k))
    );
  }

  if (targetArea === 'meliponicultura') {
    const meliKeywords = ['manejo', 'atrativo', 'caixa', 'ferramenta', 'isca', 'captura', 'divisão', 'higiene', 'acessório'];
    return checkList.some(c => 
      MELIPONICULTURA_CATEGORIES.some(mc => mc.toLowerCase() === c) ||
      meliKeywords.some(k => c.includes(k))
    );
  }

  return true;
}

export function doesProductMatchCategory(
  product: { category?: string; categories?: string[]; isKit?: boolean },
  targetCategory: string
): boolean {
  if (!targetCategory || targetCategory === 'Todos') return true;
  
  if (targetCategory === 'Kits e Ofertas' || targetCategory === 'Kits para meliponicultura' || targetCategory === 'Kits e presentes') {
    if (product.isKit) return true;
  }

  const normTarget = targetCategory.toLowerCase().trim();
  const cat = (product.category || '').toLowerCase().trim();
  if (cat === normTarget) return true;

  if (product.categories && product.categories.some(c => c.toLowerCase().trim() === normTarget)) {
    return true;
  }

  return false;
}
