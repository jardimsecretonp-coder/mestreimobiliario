import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

export interface StoreTexts {
  // 1. Topo & Busca
  promoBarText: string;
  promoBarEnabled: boolean;
  searchPlaceholder: string;
  cartButtonLabel: string;

  // 2. Títulos e Subtítulos de Seções
  audienceBadge: string;
  audienceTitle: string;
  audienceSubtitle: string;
  
  catalogTitleAll: string;
  catalogTitleBees: string;
  catalogTitleHoney: string;
  catalogTitleOffers: string;
  catalogSubtitle: string;

  // 3. Cards dos 2 Públicos-Alvo
  cardMeliTitle: string;
  cardMeliDesc: string;
  cardMeliButton: string;
  cardMeliTag: string;

  cardHoneyTitle: string;
  cardHoneyDesc: string;
  cardHoneyButton: string;
  cardHoneyTag: string;

  // 4. Benefícios e Selos de Confiança (Estilo Abelha Brasil)
  benefit1Title: string;
  benefit1Desc: string;
  benefit2Title: string;
  benefit2Desc: string;
  benefit3Title: string;
  benefit3Desc: string;
  benefit4Title: string;
  benefit4Desc: string;

  // 5. Contato & WhatsApp
  whatsappNumber: string; // apenas dígitos, ex: 5511999999999
  whatsappDisplay: string; // formatado para exibição, ex: (11) 99999-9999
  whatsappDefaultMsg: string;
  supportEmail: string;
  businessHours: string;

  // 6. Rodapé & Confiança
  footerBio: string;
  footerSecurityText: string;
  footerPaymentInfo: string;
  copyrightText: string;

  // 7. Atualização
  updatedAt?: string;
}

export const DEFAULT_STORE_TEXTS: StoreTexts = {
  // Topo & Busca
  promoBarText: 'CUPOM DE PRIMEIRA COMPRA • ABELHA10 • Frete grátis em pedidos acima de R$ 250',
  promoBarEnabled: true,
  searchPlaceholder: 'O que você está buscando hoje? (Ex: mel de jataí, própolis, caixa inpa...)',
  cartButtonLabel: 'Adicionar ao Carrinho',

  // Títulos
  audienceBadge: 'Navegação por Público-Alvo',
  audienceTitle: 'Coleção Méis e Meliponicultura Sustentável',
  audienceSubtitle: 'Encontre exatamente o que você procura para o seu manejo ou para o seu consumo diário.',

  catalogTitleAll: 'Catálogo Geral de Produtos',
  catalogTitleBees: 'Materiais para Meliponicultura',
  catalogTitleHoney: 'Coleção Méis de Abelhas sem Ferrão!',
  catalogTitleOffers: 'Kits Especiais e Ofertas',
  catalogSubtitle: 'Produtos autênticos, manejo responsável e pureza garantida da natureza para você.',

  // Cards
  cardMeliTitle: 'Para quem cria abelhas',
  cardMeliDesc: 'Materiais, ferramentas, atrativos e acessórios para cuidar das suas colônias de abelhas sem ferrão.',
  cardMeliButton: 'Explorar materiais',
  cardMeliTag: 'Meliponicultura',

  cardHoneyTitle: 'Para quem ama produtos das abelhas',
  cardHoneyDesc: 'Descubra méis, própolis e outros produtos derivados das abelhas.',
  cardHoneyButton: 'Conhecer produtos',
  cardHoneyTag: 'Produtos das Abelhas',

  // Selos
  benefit1Title: '100% Puro & Artesanal',
  benefit1Desc: 'Méis florais nativos e derivados sem pasteurização ou conservantes.',
  benefit2Title: 'Manejo Sustentável',
  benefit2Desc: 'Respeito ao ciclo das abelhas nativas e preservação da biodiversidade.',
  benefit3Title: 'Envio Cuidadoso',
  benefit3Desc: 'Embalagens seguras e proteção térmica para todo o Brasil.',
  benefit4Title: 'Atendimento Especialista',
  benefit4Desc: 'Suporte direto para tirar dúvidas sobre produtos e manejo.',

  // Contato
  whatsappNumber: '5511999999999',
  whatsappDisplay: '(11) 99999-9999',
  whatsappDefaultMsg: 'Olá! Gostaria de tirar uma dúvida sobre os produtos do Mestre Abelheiro.',
  supportEmail: 'contato@mestreabelheiro.com.br',
  businessHours: 'Segunda a Sexta, das 8h às 18h',

  // Rodapé
  footerBio: 'Criação racional e sustentável de abelhas nativas sem ferrão. Conhecimento técnico, materiais selecionados e produtos puros da colmeia.',
  footerSecurityText: 'Compra 100% Segura e Garantida',
  footerPaymentInfo: 'Ambiente criptografado com certificado SSL para proteção integral dos seus dados.',
  copyrightText: 'Mestre Abelheiro. Todos os direitos reservados.',
};

const STORAGE_KEY = 'mestre_abelheiro_store_texts';
const FIRESTORE_DOC_PATH = ['config', 'store_texts'] as const;

export function getStoredStoreTexts(): StoreTexts {
  if (typeof window === 'undefined') return DEFAULT_STORE_TEXTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_TEXTS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STORE_TEXTS, ...parsed };
  } catch (err) {
    console.warn('Erro ao ler textos da loja do localStorage:', err);
    return DEFAULT_STORE_TEXTS;
  }
}

export async function saveStoreTexts(texts: StoreTexts): Promise<void> {
  const payload: StoreTexts = {
    ...texts,
    updatedAt: new Date().toISOString()
  };

  // 1. Salvar no localStorage para resposta imediata
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Falha ao salvar textos no localStorage:', e);
  }

  // 2. Persistir no Firestore
  try {
    const docRef = doc(db, FIRESTORE_DOC_PATH[0], FIRESTORE_DOC_PATH[1]);
    await setDoc(docRef, payload, { merge: true });
  } catch (err) {
    console.error('Falha ao salvar textos no Firestore:', err);
    throw err;
  }
}

export function subscribeStoreTexts(callback: (texts: StoreTexts) => void): () => void {
  // Dispara imediatamente do cache
  callback(getStoredStoreTexts());

  try {
    const docRef = doc(db, FIRESTORE_DOC_PATH[0], FIRESTORE_DOC_PATH[1]);
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data() as Partial<StoreTexts>;
          const merged: StoreTexts = {
            ...DEFAULT_STORE_TEXTS,
            ...data
          };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch (e) {}
          callback(merged);
        }
      },
      (error) => {
        console.warn('Aviso: Ouvinte de textos da loja em fallback local:', error.message);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn('Erro ao inicializar ouvinte do Firestore para textos:', err);
    return () => {};
  }
}
