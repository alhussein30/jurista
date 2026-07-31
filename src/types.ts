export interface Product {
  id: string;
  name: string;
  english: string;
  description: string;
  price: string;
  score?: string;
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
