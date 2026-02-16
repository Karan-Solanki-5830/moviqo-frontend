// API Types

export interface Movie {
  movie_index: number;
  title: string;
  genres: string;
  overview: string;
  poster_path?: string;
  imdb_id?: string;
  vote_average?: number;
  runtime?: number;
  release_date?: string;
  original_language?: string;
  spoken_languages?: string;
  keywords?: string;
}

export interface User {
  user_id: number;
}

export interface Interaction {
  id: number;
  movie_index: number;
  action: "like" | "dislike";
  timestamp: string;
}

export type Genre =
  | "Action"
  | "Adventure"
  | "Animation"
  | "Comedy"
  | "Crime"
  | "Documentary"
  | "Drama"
  | "Family"
  | "Fantasy"
  | "History"
  | "Horror"
  | "Music"
  | "Mystery"
  | "Romance"
  | "Science Fiction"
  | "Thriller"
  | "War"
  | "Western";

export const GENRES: Genre[] = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
  "War",
  "Western",
];
