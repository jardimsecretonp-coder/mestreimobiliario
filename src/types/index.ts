export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'student';
  city?: string;
  phone?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  price: number;
  durationHours: number;
  totalLessons: number;
  published: boolean;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  thumbnail?: string;
  moduleCoverUrl?: string; // Capa exclusiva do módulo na área de membros
  salesCoverUrl?: string;  // Capa comercial do módulo para a página de vendas
  published: boolean;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail: string;           // Legado/fallback mantido para compatibilidade total
  lessonThumbnailUrl?: string; // Thumbnail exclusiva da aula na área de membros (16:9)
  salesCoverUrl?: string;      // Capa promocional da aula na página de vendas (se houver)
  durationMinutes: number;
  order: number;
  isFreePreview: boolean;
  published: boolean;
}

export interface LessonMaterial {
  id: string;
  lessonId: string;
  title: string;
  type: 'pdf' | 'link' | 'image' | 'document';
  url: string;
}

export interface LessonProgress {
  userId: string;
  lessonId: string;
  completed: boolean;
  progressPercent: number;
  lastWatchedAt: string;
}

export interface Species {
  id: string;
  popularName: string;
  scientificName: string;
  image: string;
  description: string;
  characteristics: string;
  habitat: string;
  curiosities: string;
  management: string;
  published: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  profession: string;
  content: string;
  rating: number;
  avatar?: string;
  published: boolean;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  category: string;
  categories?: string[];
  storeArea?: 'meliponicultura' | 'produtos_abelhas' | 'ambas';
  isKit?: boolean;
  featured?: boolean;
  species?: string;
  volumeOrWeight?: string;
  origin?: string;
  conservation?: string;
  stock: number;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
