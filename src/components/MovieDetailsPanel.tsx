'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Movie } from '@/types';
import { Star, Clock, Calendar, Globe, ExternalLink, Play, Plus, Share2 } from 'lucide-react';

interface MovieDetailsPanelProps {
    movie: Movie | null;
}

export default function MovieDetailsPanel({ movie }: MovieDetailsPanelProps) {
    if (!movie) {
        return (
            <div className="h-full flex items-center justify-center">
                <p className="text-zinc-500 text-lg">Select a movie to view details</p>
            </div>
        );
    }

    const genres = movie.genres.split(',').map(g => g.trim().replace(/['"]/g, '')).filter(Boolean);
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;
    const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : null;


    let languages: string[] = [];
    if (movie.spoken_languages) {
        try {
            const parsed = movie.spoken_languages.replace(/'/g, '"');
            languages = JSON.parse(parsed);
        } catch {
            languages = [];
        }
    }


    let keywords: string[] = [];
    if (movie.keywords) {
        try {
            const parsed = movie.keywords.replace(/'/g, '"');
            keywords = JSON.parse(parsed);
        } catch {
            keywords = [];
        }
    }

    const formatRuntime = (minutes?: number) => {
        if (!minutes) return null;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const getPosterUrl = () => {
        if (movie.poster_path && movie.poster_path !== 'nan') {
            return `https://image.tmdb.org/t/p/w500/${movie.poster_path}`;
        }
        return `https://picsum.photos/seed/${movie.movie_index}/400/600`;
    };

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={movie.movie_index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="h-full flex flex-col bg-gradient-to-b from-deadpool-black to-deadpool-black overflow-y-auto scrollbar-hide"
            >

                <div className="relative h-40 flex-shrink-0">

                    <div className="absolute inset-0">
                        <img
                            src={getPosterUrl()}
                            alt=""
                            className="w-full h-full object-cover opacity-30 blur-xl"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-deadpool-black/50 via-deadpool-black/70 to-deadpool-black" />
                    </div>


                    <motion.div
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.4 }}
                    >
                        <div className="relative">

                            <div className="absolute -inset-2 bg-deadpool-red/20 rounded-2xl blur-xl" />
                            <img
                                src={getPosterUrl()}
                                alt={movie.title}
                                className="relative w-24 h-36 object-cover rounded-lg shadow-2xl border-2 border-deadpool-red/30"
                                onError={(e) => {
                                    e.currentTarget.src = `https://picsum.photos/seed/${movie.movie_index}/400/600`;
                                }}
                            />

                            {rating && parseFloat(rating) >= 7 && (
                                <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-deadpool-red flex items-center justify-center shadow-lg shadow-deadpool-red/30">
                                    <span className="text-white font-bold text-xs">{Math.round(parseFloat(rating) * 10)}%</span>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>


                <div className="flex-1 px-4 pt-10 pb-4">

                    <motion.h1
                        className="text-lg font-bold text-white text-center mb-1 leading-tight"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        {movie.title}
                    </motion.h1>


                    <motion.div
                        className="flex items-center justify-center gap-2 text-zinc-400 text-xs mb-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.25 }}
                    >
                        {releaseYear && <span>{releaseYear}</span>}
                        {releaseYear && genres.length > 0 && <span className="text-zinc-600">|</span>}
                        {genres.slice(0, 2).map((genre, i) => (
                            <span key={i}>
                                {genre}
                                {i < Math.min(genres.length - 1, 1) && <span className="text-zinc-600 ml-2">|</span>}
                            </span>
                        ))}
                    </motion.div>



                    <motion.div
                        className="flex items-center justify-center gap-2 mb-4"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <button className="flex items-center gap-2 bg-deadpool-red hover:bg-deadpool-crimson text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all hover:shadow-lg hover:shadow-deadpool-red/30">
                            <Play className="w-4 h-4 fill-white" />
                            <span>Trailer</span>
                        </button>
                        <button className="w-9 h-9 rounded-lg glass-card border border-zinc-700/50 flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors" aria-label="Add to list">
                            <Plus className="w-4 h-4" />
                        </button>
                        <button className="w-9 h-9 rounded-lg glass-card border border-zinc-700/50 flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors" aria-label="Share">
                            <Share2 className="w-4 h-4" />
                        </button>
                    </motion.div>


                    <motion.div
                        className="grid grid-cols-3 gap-2 mb-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.35 }}
                    >

                        {rating && (
                            <div className="glass-card rounded-lg p-2 text-center">
                                <div className="flex items-center justify-center gap-1">
                                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                    <span className="text-white font-bold text-sm">{rating}</span>
                                </div>
                                <span className="text-zinc-500 text-[10px] uppercase tracking-wider">IMDb</span>
                            </div>
                        )}


                        {movie.runtime && (
                            <div className="glass-card rounded-lg p-2 text-center">
                                <div className="flex items-center justify-center gap-1">
                                    <Clock className="w-3 h-3 text-zinc-400" />
                                    <span className="text-white font-bold text-sm">{formatRuntime(movie.runtime)}</span>
                                </div>
                                <span className="text-zinc-500 text-[10px] uppercase tracking-wider">Runtime</span>
                            </div>
                        )}


                        {releaseYear && (
                            <div className="glass-card rounded-lg p-2 text-center">
                                <div className="flex items-center justify-center gap-1">
                                    <Calendar className="w-3 h-3 text-zinc-400" />
                                    <span className="text-white font-bold text-sm">{releaseYear}</span>
                                </div>
                                <span className="text-zinc-500 text-[10px] uppercase tracking-wider">Year</span>
                            </div>
                        )}
                    </motion.div>


                    <motion.div
                        className="mb-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <h2 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">Overview</h2>
                        <p className="text-zinc-300 text-xs leading-relaxed">
                            {movie.overview || 'No overview available for this movie.'}
                        </p>
                    </motion.div>


                    {genres.length > 0 && (
                        <motion.div
                            className="mb-8"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.45 }}
                        >
                            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Genres</h2>
                            <div className="flex flex-wrap gap-2">
                                {genres.map((genre, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1.5 text-sm font-medium bg-zinc-800/50 text-zinc-300 rounded-lg border border-zinc-700/50 hover:border-deadpool-red/30 hover:bg-deadpool-red/10 transition-colors cursor-pointer"
                                    >
                                        {genre}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    )}


                    {languages.length > 0 && (
                        <motion.div
                            className="mb-8"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                        >
                            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Globe className="w-4 h-4" />
                                Languages
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {languages.slice(0, 5).map((lang, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1.5 text-sm font-medium bg-zinc-800/30 text-zinc-400 rounded-lg"
                                    >
                                        {lang}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    )}


                    {keywords.length > 0 && (
                        <motion.div
                            className="mb-8"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.55 }}
                        >
                            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Keywords</h2>
                            <div className="flex flex-wrap gap-2">
                                {keywords.slice(0, 8).map((keyword, index) => (
                                    <span
                                        key={index}
                                        className="px-2 py-1 text-xs font-medium bg-zinc-900 text-zinc-500 rounded border border-zinc-800"
                                    >
                                        #{keyword}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    )}


                    {movie.imdb_id && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                        >
                            <a
                                href={`https://www.imdb.com/title/${movie.imdb_id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl glass-card border border-zinc-700/50 text-yellow-500 hover:text-yellow-400 hover:border-yellow-500/30 transition-all group"
                            >
                                <span className="font-bold">View on IMDb</span>
                                <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </a>
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
