export type Role = 'user' | 'seller2' | 'moderator' | 'admin';

export interface ApiResult<T = unknown> {
  status: number;
  body: T;
}

export interface Product {
  id: number;
  slug: string;
  public_id: string;
  url: string;
  title: string;
  price: number;
  currency: string;
  location: string;
  views_count: number;
  days_remaining: number | null;
  is_expired: boolean;
  is_watchlisted: boolean;
  seller?: { id: number; name: string; phone_number: string | null };
  images?: Array<{ url: string; is_primary: boolean; position: number }>;
  primary_image?: { url: string } | null;
  [key: string]: unknown;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  subcategories?: Array<{ id: number; name: string; slug?: string }>;
  [key: string]: unknown;
}

export interface User {
  id: number;
  name: string;
  email: string | null;
  role: string;
  roles: string[];
  [key: string]: unknown;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    [key: string]: unknown;
  };
}
