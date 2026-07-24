export interface Product {
  id: string;
  name: string;
  english: string;
  description: string;
  price: string;
  category: 'beans' | 'gear' | 'signature';
  score?: string; // SCA score
  rating: number;
  bgGradient: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
}
