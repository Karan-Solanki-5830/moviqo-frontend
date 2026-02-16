'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SwipeCard from './SwipeCard';
import MovieDetailsPanel from './MovieDetailsPanel';
import { Movie } from '@/types';
import { Film, Home, Search, Bell, User, ThumbsUp, ThumbsDown, History, Heart, X } from 'lucide-react';

interface SwipeDeckProps {
    onLike: (movie: Movie) => void;
    onDislike: (movie: Movie) => void;
    fetchNextMovie: () => Promise<Movie | null>;
}

const PRELOAD_COUNT = 3;

export default function SwipeDeck({ onLike, onDislike, fetchNextMovie }: SwipeDeckProps) {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeNav, setActiveNav] = useState('home');

    const isLoadingRef = useRef(false);

    useEffect(() => {
        loadInitialMovies();
    }, []);

    useEffect(() => {
        const remainingMovies = movies.length - currentIndex;
        if (remainingMovies <= PRELOAD_COUNT && !isLoadingRef.current) {
            loadNextMovie();
        }
    }, [currentIndex, movies.length]);

    const loadInitialMovies = async () => {
        setIsLoading(true);
        setError(null);
        const newMovies: Movie[] = [];

        try {
            for (let i = 0; i < 5; i++) {
                const movie = await fetchNextMovie();
                if (movie) newMovies.push(movie);
            }

            if (newMovies.length === 0) {
                setError('No movies available. Please try again.');
            } else {
                setMovies(newMovies);
            }
        } catch (err) {
            setError('Failed to load movies. Please refresh the page.');
            console.error('Error loading movies:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const loadNextMovie = async () => {
        if (isLoadingRef.current) return;

        isLoadingRef.current = true;
        try {
            const movie = await fetchNextMovie();
            if (movie) {
                setMovies(prev => [...prev, movie]);
            }
        } catch (err) {
            console.error('Error loading next movie:', err);
        } finally {
            isLoadingRef.current = false;
        }
    };

    const handleAction = useCallback(async (action: 'like' | 'dislike') => {
        if (isProcessing || currentIndex >= movies.length) return;

        setIsProcessing(true);
        const currentMovie = movies[currentIndex];

        try {
            if (action === 'like') {
                await onLike(currentMovie);
            } else {
                await onDislike(currentMovie);
            }
        } catch (err) {
            console.error('Error submitting feedback:', err);
        }

        setTimeout(() => {
            setCurrentIndex(prev => prev + 1);
            setIsProcessing(false);
        }, 300);
    }, [currentIndex, movies, onLike, onDislike, isProcessing]);


    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
                <div className="text-center space-y-6">
                    <motion.div
                        className="w-20 h-20 border-4 border-zinc-800 border-t-deadpool-red rounded-full mx-auto"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                    <p className="text-zinc-400 text-xl font-medium">Loading amazing movies...</p>
                </div>
            </div>
        );
    }


    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
                <div className="text-center space-y-6 max-w-md px-4">
                    <div className="w-24 h-24 rounded-full bg-deadpool-red/10 flex items-center justify-center mx-auto">
                        <Film className="w-12 h-12 text-deadpool-red" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">{error}</h2>
                    <button
                        onClick={loadInitialMovies}
                        className="px-8 py-3 bg-gradient-to-r from-deadpool-red to-deadpool-crimson text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-deadpool-red/30 transition-all"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const currentMovie = movies[currentIndex];


    if (!currentMovie) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
                <div className="text-center space-y-6">
                    <div className="w-24 h-24 rounded-full bg-deadpool-red/10 flex items-center justify-center mx-auto">
                        <Heart className="w-12 h-12 text-deadpool-red" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">{"You've seen all available movies!"}</h2>
                    <p className="text-zinc-400">Check back later for more recommendations.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex">

            <aside className="hidden lg:flex flex-col w-20 bg-[#0a0a0a] border-r border-zinc-800/50 py-6">

                <div className="flex justify-center mb-8">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-deadpool-red to-deadpool-crimson flex items-center justify-center">
                        <Film className="w-6 h-6 text-white" />
                    </div>
                </div>


                <nav className="flex-1 flex flex-col items-center gap-2">
                    {[
                        { icon: Home, id: 'home', label: 'Home' },
                        { icon: Search, id: 'search', label: 'Search' },
                        { icon: Film, id: 'movies', label: 'Movies' },
                        { icon: Heart, id: 'favorites', label: 'Favorites' },
                        { icon: History, id: 'history', label: 'History' },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveNav(item.id)}
                            className={`
                                relative w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200
                                ${activeNav === item.id
                                    ? 'bg-deadpool-red/20 text-deadpool-red'
                                    : 'text-zinc-500 hover:text-white hover:bg-zinc-800/50'
                                }
                            `}
                            aria-label={item.label}
                        >
                            {activeNav === item.id && (
                                <motion.div
                                    className="absolute left-0 w-1 h-6 bg-deadpool-red rounded-r-full"
                                    layoutId="activeNav"
                                />
                            )}
                            <item.icon className="w-5 h-5" />
                        </button>
                    ))}
                </nav>


                <div className="flex flex-col items-center gap-4 mt-auto">
                    <button className="w-12 h-12 rounded-xl text-zinc-500 hover:text-white hover:bg-zinc-800/50 flex items-center justify-center transition-colors" aria-label="Notifications">
                        <Bell className="w-5 h-5" />
                    </button>
                    <button className="w-10 h-10 rounded-full bg-gradient-to-br from-deadpool-red to-deadpool-glow flex items-center justify-center" aria-label="Profile">
                        <User className="w-5 h-5 text-white" />
                    </button>
                </div>
            </aside>


            <div className="flex-1 flex flex-col lg:flex-row">

                <div className="flex-1 relative overflow-hidden">

                    <div className="absolute inset-0">
                        <img
                            src={currentMovie.poster_path ? `https://image.tmdb.org/t/p/w1280/${currentMovie.poster_path}` : `https://picsum.photos/seed/${currentMovie.movie_index}/1920/1080`}
                            alt=""
                            className="w-full h-full object-cover opacity-20 blur-2xl scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/50" />
                    </div>


                    <div className="relative h-full flex flex-col lg:flex-row items-center justify-center p-4 lg:p-6">
                        <div className="w-full max-w-[240px] lg:max-w-[280px] mb-4 lg:mb-0 lg:mr-8">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentMovie.movie_index}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.4 }}
                                    className="aspect-[2/3] poster-glow rounded-[20px]"
                                >
                                    <SwipeCard movie={currentMovie} />
                                </motion.div>
                            </AnimatePresence>


                            <motion.div
                                className="flex items-center justify-center gap-4 mt-6"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >

                                <motion.button
                                    onClick={() => handleAction('dislike')}
                                    disabled={isProcessing}
                                    className="group relative w-12 h-12 rounded-full glass-card border-2 border-zinc-700/50 hover:border-deadpool-red/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    whileHover={{ scale: isProcessing ? 1 : 1.1 }}
                                    whileTap={{ scale: isProcessing ? 1 : 0.95 }}
                                    aria-label="Dislike"
                                >
                                    <div className="absolute inset-0 rounded-full bg-deadpool-red/0 group-hover:bg-deadpool-red/10 transition-colors" />
                                    <div className="relative flex items-center justify-center w-full h-full">
                                        <X className="w-6 h-6 text-deadpool-red" strokeWidth={2.5} />
                                    </div>
                                </motion.button>


                                <motion.button
                                    onClick={() => handleAction('like')}
                                    disabled={isProcessing}
                                    className="group relative w-14 h-14 rounded-full bg-gradient-to-br from-deadpool-red to-deadpool-crimson shadow-xl shadow-deadpool-red/30 hover:shadow-deadpool-red/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    whileHover={{ scale: isProcessing ? 1 : 1.1 }}
                                    whileTap={{ scale: isProcessing ? 1 : 0.95 }}
                                    aria-label="Like"
                                >
                                    <div className="relative flex items-center justify-center w-full h-full">
                                        <ThumbsUp className="w-7 h-7 text-white" strokeWidth={2.5} />
                                    </div>
                                </motion.button>


                                <motion.button
                                    onClick={() => handleAction('dislike')}
                                    disabled={isProcessing}
                                    className="group relative w-12 h-12 rounded-full glass-card border-2 border-zinc-700/50 hover:border-zinc-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    whileHover={{ scale: isProcessing ? 1 : 1.1 }}
                                    whileTap={{ scale: isProcessing ? 1 : 0.95 }}
                                    aria-label="Skip"
                                >
                                    <div className="absolute inset-0 rounded-full bg-zinc-500/0 group-hover:bg-zinc-500/10 transition-colors" />
                                    <div className="relative flex items-center justify-center w-full h-full">
                                        <ThumbsDown className="w-6 h-6 text-zinc-400" strokeWidth={2.5} />
                                    </div>
                                </motion.button>
                            </motion.div>


                            <motion.div
                                className="mt-6 flex items-center justify-center"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 }}
                            >
                                <div className="flex items-center gap-2 px-4 py-2 glass-card rounded-full">
                                    <div className="w-2 h-2 rounded-full bg-deadpool-red animate-pulse" />
                                    <span className="text-xs text-zinc-400">
                                        {currentIndex + 1} / {movies.length} movies
                                    </span>
                                </div>
                            </motion.div>
                        </div>


                        <div className="hidden xl:block flex-1 max-w-sm">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentMovie.movie_index}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.4 }}
                                >
                                    <span className="text-deadpool-red text-xs font-semibold uppercase tracking-wider">Featured Movie</span>
                                    <h1 className="text-3xl font-black text-white mt-2 mb-3 leading-tight">
                                        {currentMovie.title}
                                    </h1>

                                    <div className="flex items-center gap-4 mb-6">
                                        {currentMovie.vote_average && (
                                            <div className="flex items-center gap-2 bg-yellow-500 px-3 py-1.5 rounded-md">
                                                <span className="text-black font-black text-sm">IMDb</span>
                                                <span className="text-black font-bold">{currentMovie.vote_average.toFixed(1)}</span>
                                            </div>
                                        )}
                                        {currentMovie.release_date && (
                                            <span className="text-zinc-400 font-medium">
                                                {new Date(currentMovie.release_date).getFullYear()}
                                            </span>
                                        )}
                                        <span className="text-zinc-400 font-medium">
                                            {currentMovie.genres.split(',').map(g => g.trim().replace(/['"]/g, '')).join(' • ')}
                                        </span>
                                    </div>

                                    <p className="text-zinc-300 text-lg leading-relaxed line-clamp-4">
                                        {currentMovie.overview || 'An exciting movie waiting to be discovered.'}
                                    </p>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>


                <div className="hidden lg:block w-[350px] bg-zinc-950/50 border-l border-zinc-800/50 overflow-hidden">
                    <MovieDetailsPanel movie={currentMovie} />
                </div>
            </div>


            <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0a0a0a]/95 backdrop-blur-lg border-t border-zinc-800/50 px-4 py-3 z-50">
                <div className="flex items-center justify-around">
                    {[
                        { icon: Home, id: 'home', label: 'Home' },
                        { icon: Search, id: 'search', label: 'Search' },
                        { icon: Film, id: 'movies', label: 'Movies' },
                        { icon: Heart, id: 'favorites', label: 'Favorites' },
                        { icon: User, id: 'profile', label: 'Profile' },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveNav(item.id)}
                            className={`
                                flex flex-col items-center gap-1 p-2 rounded-xl transition-colors
                                ${activeNav === item.id ? 'text-deadpool-red' : 'text-zinc-500'}
                            `}
                            aria-label={item.label}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="text-xs font-medium">{item.label}</span>
                        </button>
                    ))}
                </div>
            </nav>
        </div>
    );
}
