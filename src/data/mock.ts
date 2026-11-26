export type { Testimonial, Species, Faq, User } from '../types';
import { Species, Testimonial, Faq, User } from '../types';

export * from '../services/courseStore';
export {
  defaultCourse as mockCoursesArray,
  defaultModules as mockModules,
  defaultLessons as mockLessons,
  defaultProducts as mockProducts,
} from '../services/courseStore';

import { defaultCourse } from '../services/courseStore';
export const mockCourses = [defaultCourse];

export const mockUser: User = {
  id: 'usr_admin_1',
  name: 'Mestre Abelheiro',
  email: 'jardimsecretonp@gmail.com',
  role: 'admin',
  city: 'Nova Petrópolis - RS',
  phone: '(54) 99999-9999',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
};

export const mockSpecies: Species[] = [
  {
    id: 'sp_1',
    popularName: 'Jataí',
    scientificName: 'Tetragonisca angustula',
    image: 'https://images.unsplash.com/photo-1587593655182-95f7004fcd2d?auto=format&fit=crop&q=80',
    description: 'A abelha sem ferrão mais popular e adaptável do Brasil. Produz mel de aroma suave e propriedades medicinais.',
    characteristics: 'Tamanho pequeno (4-5mm), cor amarelada com listras discretas, tubo de entrada de cera clara.',
    habitat: 'Ocorre em todo o território nacional, adaptando-se até mesmo em áreas urbanas.',
    curiosities: 'Possui sentinelas que vigiam o tubo de entrada suspensas no ar.',
    management: 'Fácil manejo, excelente para iniciantes. Aceita caixas tipo INPA pequenas.',
    published: true,
  },
  {
    id: 'sp_2',
    popularName: 'Mandaçaia',
    scientificName: 'Melipona quadrifasciata',
    image: 'https://images.unsplash.com/photo-1534066914565-d0ff081ce4e2?auto=format&fit=crop&q=80',
    description: 'Abelha robusta e nobre, símbolo da meliponicultura brasileira com quatro listras douradas no abdômen.',
    characteristics: 'Porte médio a grande (10-11mm), listras amarelas bem visíveis no abdômen.',
    habitat: 'Mata Atlântica e florestas de araucária nas regiões Sul e Sudeste.',
    curiosities: 'Seu nome indígena significa "vigilante bonito" devido ao porte avantajado.',
    management: 'Requer caixas com madeira mais espessa (3cm ou mais) para isolamento térmico.',
    published: true,
  },
  {
    id: 'sp_3',
    popularName: 'Uruçu Amarela',
    scientificName: 'Melipona flavolineata',
    image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&q=80',
    description: 'Espécie fascinante do Norte e Nordeste, grande produtora de mel saboroso.',
    characteristics: 'Abelha grande e peluda de coloração amarelada vibrante.',
    habitat: 'Regiões de mata tropical e transição.',
    curiosities: 'Muito mansa e defensora dedicada da colônia sem ferroar.',
    management: 'Excelente produtora em meliponários comerciais em regiões quentes.',
    published: true,
  }
];

export const mockTestimonials: Testimonial[] = [
  {
    id: 't_1',
    name: 'Carlos Alberto Mendes',
    city: 'São Paulo - SP',
    profession: 'Corretor de Imóveis de Alto Padrão',
    content: 'O método do William Ballduino mudou completamente minha abordagem de vendas. Fechei minha primeira mansão em Alphaville em menos de 30 dias após aplicar as técnicas de prospecção!',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    published: true,
  },
  {
    id: 't_2',
    name: 'Mariana Duarte',
    city: 'Florianópolis - SC',
    profession: 'Corretora Associada',
    content: 'As técnicas de contorno de objeção e fechamento são surreais. Tripliquei minhas comissões este semestre e hoje domino o mercado de luxo na minha região.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    published: true,
  },
  {
    id: 't_3',
    name: 'Roberto Silveira',
    city: 'Belo Horizonte - MG',
    profession: 'Gerente de Vendas Imobiliárias',
    content: 'Melhor treinamento do mercado imobiliário brasileiro. Didática impecável e estratégias reais que funcionam no dia a dia da imobiliária. Recomendo a todos os corretores.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    published: true,
  }
];

export const mockFaqs: Faq[] = [
  {
    id: 'faq_1',
    question: 'As abelhas sem ferrão são perigosas para crianças ou animais de estimação?',
    answer: 'Não! As abelhas nativas brasileiras (meliponíneos) não possuem ferrão funcional. Elas são completamente inofensivas e seguras para criar em quintais, varandas e até em apartamentos.',
    order: 1,
    published: true,
  },
  {
    id: 'faq_2',
    question: 'Preciso de autorização do IBAMA para criar abelhas sem ferrão?',
    answer: 'A legislação brasileira reconhece e incentiva a meliponicultura. A criação racional para consumo próprio e preservação em pequena escala é amplamente permitida pelos órgãos ambientais estaduais (SISVAM/SISPASS), e no curso ensinamos todo o passo a passo da regulamentação.',
    order: 2,
    published: true,
  },
  {
    id: 'faq_3',
    question: 'Como funciona o acesso ao curso e às aulas?',
    answer: 'O acesso é imediato após a confirmação do pagamento. Você recebe seu login por e-mail e tem acesso vitalício a todas as aulas gravadas em alta definição, materiais de apoio e suporte exclusivo.',
    order: 3,
    published: true,
  },
  {
    id: 'faq_4',
    question: 'Tenho suporte para tirar dúvidas durante o aprendizado?',
    answer: 'Sim! Temos suporte direto com o instrutor na área de membros, além de uma comunidade ativa de meliponicultores para troca de experiências.',
    order: 4,
    published: true,
  }
];
