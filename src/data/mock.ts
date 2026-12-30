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
  name: 'Mestre Alto Padrão',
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
    profession: 'Corretor de Imóveis · Alto Padrão',
    content: 'Reestruturei minha rotina de captação e a forma como apresento comparativos de mercado nas visitas. Em dois meses, passei a fechar contratos com exclusividade em condomínios de Alphaville sem precisar disputar preço com outros corretores.',
    rating: 5,
    avatar: '',
    published: true,
  },
  {
    id: 't_2',
    name: 'Mariana Duarte',
    city: 'Florianópolis - SC',
    profession: 'Corretora Associada · Imobiliária Litoral',
    content: 'O módulo de atendimento consultivo e contorno de objeções mudou completamente a qualidade das minhas reuniões. Consegui organizar minha carteira de compradores e dobrar minha taxa de conversão de visitas em propostas formais.',
    rating: 5,
    avatar: '',
    published: true,
  },
  {
    id: 't_3',
    name: 'Roberto Silveira',
    city: 'Belo Horizonte - MG',
    profession: 'Gerente Comercial · Setor Imobiliário',
    content: 'Conteúdo direto ao ponto, sem promessas irreais. Aplicamos o roteiro de qualificação e documentação com toda a nossa equipe de 12 corretores e reduzimos drasticamente o tempo entre proposta e assinatura em cartório.',
    rating: 5,
    avatar: '',
    published: true,
  }
];

export const mockFaqs: Faq[] = [
  {
    id: 'faq_1',
    question: 'O treinamento serve tanto para corretores iniciantes quanto para experientes?',
    answer: 'Sim. A grade foi organizada de forma progressiva: quem está começando constrói processos sólidos de captação, atendimento e documentação desde o primeiro dia, enquanto corretores experientes refinam a negociação de imóveis de maior ticket e estruturam previsibilidade de carteira.',
    order: 1,
    published: true,
  },
  {
    id: 'faq_2',
    question: 'Como recebo o acesso às aulas após a matrícula?',
    answer: 'Assim que o pagamento via PIX ou cartão de crédito é confirmado, seu acesso à área de membros é liberado automaticamente com o e-mail informado no cadastro. Você pode assistir pelo computador, tablet ou celular no horário que preferir.',
    order: 2,
    published: true,
  },
  {
    id: 'faq_3',
    question: 'Por quanto tempo terei acesso ao conteúdo e às atualizações?',
    answer: 'Sua matrícula garante acesso contínuo a todos os 9 módulos, materiais de apoio e atualizações futuras incluídas no programa, além da emissão do certificado de conclusão ao finalizar as aulas.',
    order: 3,
    published: true,
  },
  {
    id: 'faq_4',
    question: 'Como funciona a garantia de 7 dias?',
    answer: 'Você tem 7 dias corridos após a inscrição para conhecer a plataforma, assistir às aulas e avaliar o método na prática. Caso entenda que o treinamento não atende ao seu momento profissional, basta solicitar o reembolso integral dentro desse prazo.',
    order: 4,
    published: true,
  }
];
