'use client';

import { Star, Play } from 'lucide-react';
import { Movie } from '@/types';

interface SwipeCardProps {
    movie: Movie;
}

export default function SwipeCard({ movie }: SwipeCardProps) {
    const genres = movie.genres.split(',').map(g => g.trim().replace(/['"]/g, '')).filter(Boolean);
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : null;

    const getPosterUrl = () => {
        if (movie.poster_path && movie.poster_path !== 'nan' && movie.poster_path !== null) {
            return `https://image.tmdb.org/t/p/w780/${movie.poster_path}`;
        }
        return `https://picsum.photos/seed/${movie.movie_index}/500/750`;
    };

    return (
        <div className="relative w-full h-full group">

            <div className="absolute -inset-2 bg-gradient-to-br from-deadpool-red/20 via-transparent to-deadpool-red/10 rounded-[36px] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />


            <div className="relative w-full h-full rounded-[28px] overflow-hidden bg-zinc-900 shadow-2xl border border-zinc-800/50">

                <div className="absolute inset-0">
                    <img
                        src={getPosterUrl()}
                        alt={movie.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="eager"
                        onError={(e) => {
                            e.currentTarget.src = `https://picsum.photos/seed/${movie.movie_index}/500/750`;
                        }}
                    />
                </div>


                <div className="absolute inset-0 bg-gradient-to-t from-deadpool-crimson/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />


                <div className="absolute inset-0 bg-gradient-to-t from-deadpool-black via-deadpool-black/60 to-transparent" />

                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="w-20 h-20 rounded-full bg-deadpool-red/90 backdrop-blur-sm flex items-center justify-center shadow-xl shadow-deadpool-red/30 transform scale-90 group-hover:scale-100 transition-transform duration-300">
                        <Play className="w-10 h-10 text-white fill-white ml-1" />
                    </div>
                </div>


                {movie.vote_average && (
                    <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-white font-bold text-sm">{rating}</span>
                    </div>
                )}


                <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex flex-wrap gap-2 mb-3">
                        <span className="text-zinc-400 text-sm font-medium">
                            {genres.join(' • ')}
                        </span>
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-3 leading-tight line-clamp-2">
                        {movie.title}
                    </h3>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-yellow-500 px-3 py-1.5 rounded-md">
                            <span className="text-black font-black text-xs tracking-tight">IMDb</span>
                            <Star className="w-3 h-3 text-black fill-black" />
                            <span className="text-black font-bold text-sm">{rating}</span>
                        </div>

                        <button className="flex-1 flex items-center justify-center gap-2 bg-deadpool-red hover:bg-deadpool-crimson text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200">
                            <Play className="w-4 h-4 fill-white" />
                            <span>Watch Now</span>
                        </button>
                    </div>
                </div>


                <div className="absolute inset-0 rounded-[28px] border border-white/5 pointer-events-none" />
            </div>
        </div >
    );
}
