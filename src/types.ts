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

export interface Comment {
  id: string;
  name: string;
  comment: string;
  photoUrl?: string;
  rating: number;
  createdAt: any;
}
