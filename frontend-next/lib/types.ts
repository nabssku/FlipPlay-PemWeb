export type MediaType = 'movie' | 'song';

export type Media = {
  id: number;
  title: string;
  type: MediaType;
  release_year: number;
  creator: string;
  genre: string | null;
  thumbnail_path: string | null;
  thumbnail_url: string | null;
  details: string;
  created_at: string;
};

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'creator';
};

/** Laravel Resource collection mengembalikan { data: [...] } */
export type Collection<T> = { data: T[] };
