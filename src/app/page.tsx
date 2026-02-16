'use client';


import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MinimalBackground from '../components/MinimalBackground';
import LandingPage from '@/components/LandingPage';
import ConfidenceMeter from '@/components/ConfidenceMeter';
import ContextStrip from '@/components/ContextStrip';
import { GENRE_IMAGES } from '@/lib/genreImages';


interface Movie {
  movie_index: number;
  title: string;
  genres: string;
  poster_path: string | null;
  vote_average: number | null;
  release_date: string | null;
  overview: string;
  hybrid_score?: number;
  revenue?: number;
  runtime?: number;
}

const calculateConfidence = (score?: number): number => {
  if (score === undefined || score === null) return 72; // Default fallback
  const raw = 55 + score * 35;
  return Math.max(55, Math.min(90, Math.round(raw)));
};

interface HistoryItem {
  movie_title: string;
  action: 'like' | 'dislike';
  timestamp: string;
  movie_data?: any;
}

const GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Documentary', 'Drama', 'Family', 'Fantasy', 'History',
  'Horror', 'Music', 'Mystery', 'Romance', 'Sci-Fi',
  'Thriller', 'War', 'Western'
];


const INFINITE_GENRES = [...GENRES, ...GENRES, ...GENRES];


type Page = 'landing' | 'genres' | 'swipe' | 'history';


const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const cardVariant = {
  hidden: { opacity: 0, scale: 0.9, y: 50 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', damping: 20, stiffness: 100 }
  },
  exit: { opacity: 0, x: -100, transition: { duration: 0.3 } }
};

export default function Home() {
  const [page, setPage] = useState<Page>('landing');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [userId, setUserId] = useState<number | null>(null);


  const [currentMovie, setCurrentMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };





  // Verify API URL on mount
  useEffect(() => {
    console.log('Using API URL:', process.env.NEXT_PUBLIC_API_URL || '(defaulting to internal proxy)');
  }, []);

  // 1. Initialize User Session: Sends selected genres to backend to create a user and sets user_id.
  const handleStart = async () => {
    if (selectedGenres.length < 1) return;
    setLoading(true);

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base_genres: selectedGenres })
      });

      if (!res.ok) throw new Error('Failed to create user');

      const data = await res.json();
      setUserId(data.user_id);

      // Start fetching recommendations immediately after user creation
      await fetchRecommendation(data.user_id);
      setPage('swipe');
    } catch (error) {
      console.error(error);
      alert('Error starting session. Check backend.');
    } finally {
      setLoading(false);
    }
  };





  // 2. Fetch Recommendation: Calls backend engine to get the next best movie for the current user.
  const fetchRecommendation = async (uid: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/recommend?user_id=${uid}`);
      if (!res.ok) throw new Error('Failed to fetch movie');
      const data = await res.json();
      setCurrentMovie(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };





  // Session persistence removed to ensure fresh start on reload
  useEffect(() => {
    // Optional: Clear existing session on mount just to be sure
    localStorage.removeItem('moviqo_user_id');
  }, []);


  // 3. Handle Swipe Feedback: Sends 'like'/'dislike' to backend to update preference weights, then fetches next movie.
  const handleSwipe = async (action: 'like' | 'dislike') => {
    if (!userId || !currentMovie) return;
    setLoading(true);

    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          movie_index: currentMovie.movie_index,
          action: action
        })
      });
      await fetchRecommendation(userId);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };






  // 4. Load History: Retrieves past user interactions from backend.
  const loadHistory = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/history?user_id=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const goToHistory = () => {
    if (!userId) {
      console.warn('No user session found. Please start swiping first.');
      return;
    }
    loadHistory();
    setPage('history');
  };

  const getPosterUrl = (path: string | null) => {
    if (!path) return 'https://placehold.co/500x750?text=No+Poster';
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `https://image.tmdb.org/t/p/w500${cleanPath}`;
  };

  const getGenreColor = (genre: string) => {
    switch (genre) {
      case 'Action': return 'from-orange-600/90';
      case 'Adventure': return 'from-amber-500/90';
      case 'Animation': return 'from-pink-500/90';
      case 'Comedy': return 'from-yellow-500/90';
      case 'Crime': return 'from-red-800/90';
      case 'Documentary': return 'from-emerald-600/90';
      case 'Drama': return 'from-purple-700/90';
      case 'Family': return 'from-sky-500/90';
      case 'Fantasy': return 'from-indigo-600/90';
      case 'History': return 'from-stone-600/90';
      case 'Horror': return 'from-rose-900/90';
      case 'Music': return 'from-fuchsia-600/90';
      case 'Mystery': return 'from-violet-800/90';
      case 'Romance': return 'from-rose-500/90';
      case 'Sci-Fi': return 'from-cyan-600/90';
      case 'Thriller': return 'from-teal-700/90';
      case 'War': return 'from-zinc-700/90';
      case 'Western': return 'from-orange-800/90';
      default: return 'from-deadpool-red/90';
    }
  };


  useEffect(() => {
    if (page === 'genres' && scrollContainerRef.current) {
      const scrollContainer = scrollContainerRef.current;

      const cardWidth = 220 + 24; // width + gap
      const totalWidth = scrollContainer.scrollWidth;
      scrollContainer.scrollLeft = (totalWidth / 3) - (window.innerWidth / 2) + (cardWidth / 2);

      const handleScroll = () => {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainer;
        const oneSetWidth = scrollWidth / 3;


        if (scrollLeft >= oneSetWidth * 2 - 10) {
          scrollContainer.scrollLeft = scrollLeft - oneSetWidth;
        } else if (scrollLeft <= 50) {
          scrollContainer.scrollLeft = scrollLeft + oneSetWidth;
        }
      };

      scrollContainer.addEventListener('scroll', handleScroll);
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }
  }, [page]);


  // Render: 1. Landing Page
  if (page === 'landing') {
    return <LandingPage onStart={() => setPage('genres')} />;
  }


  // Render: 2. Genre Selection Screen
  if (page === 'genres') {
    return (
      <main className="min-h-screen premium-bg text-white p-6 overflow-hidden relative">
        <MinimalBackground />
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-4xl mx-auto pt-8 flex flex-col items-center"
        >
          <motion.h1
            variants={fadeIn}
            className="text-4xl md:text-6xl font-black text-center mb-4 bg-gradient-to-r from-deadpool-red via-deadpool-crimson to-white bg-clip-text text-transparent tracking-tighter drop-shadow-2xl"
          >
            Moviqo
          </motion.h1>
          <motion.p variants={fadeIn} className="text-zinc-400 text-center mb-8 text-lg tracking-wide uppercase font-light">
            Select 3 Genres to Start Your Journey
          </motion.p>

          <motion.div
            ref={scrollContainerRef}
            variants={staggerContainer}
            style={{ scrollBehavior: 'auto' }}
            className="w-full overflow-x-auto pb-12 pt-4 px-8 scrollbar-hide flex gap-6 cursor-grab active:cursor-grabbing"
          >
            {INFINITE_GENRES.map((genre, index) => (
              <motion.button
                key={`${genre}-${index}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.05, y: -10 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleGenre(genre)}
                className={`relative flex-shrink-0 w-[140px] md:w-[180px] h-[280px] md:h-[360px] rounded-2xl overflow-hidden transition-all duration-300 group ${selectedGenres.includes(genre)
                  ? 'ring-4 shadow-[0_0_50px_rgba(0,0,0,0.6)] scale-105'
                  : 'ring-1 ring-white/10 opacity-70 hover:opacity-100'
                  } ${selectedGenres.includes(genre) ? getGenreColor(genre).replace('from-', 'ring-') : ''}`}
              >

                <img
                  src={GENRE_IMAGES[genre] || 'https://placehold.co/300x600?text=Genre'}
                  alt={genre}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />


                <div className={`absolute inset-0 transition-opacity duration-300 ${selectedGenres.includes(genre)
                  ? `bg-gradient-to-t ${getGenreColor(genre)} via-black/40 to-transparent`
                  : 'bg-gradient-to-t from-black/90 via-black/50 to-transparent group-hover:bg-black/40'
                  }`} />


                <div className="absolute inset-0 flex flex-col justify-end p-6 text-left">
                  <span className={`text-xl md:text-2xl font-black uppercase tracking-tighter leading-none mb-2 drop-shadow-xl ${selectedGenres.includes(genre) ? 'text-white scale-110 origin-left' : 'text-zinc-300'
                    }`}>
                    {genre}
                  </span>
                  <div className={`h-1 bg-white transition-all duration-300 ${selectedGenres.includes(genre) ? 'w-full' : 'w-0 group-hover:w-1/2'
                    }`} />
                </div>


                {selectedGenres.includes(genre) && (
                  <div className="absolute top-4 right-4 bg-deadpool-red text-white p-2 rounded-full shadow-lg">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                )}
              </motion.button>
            ))}
          </motion.div>


          <motion.div
            variants={fadeIn}
            className="w-full max-w-4xl grid grid-cols-3 gap-2 md:gap-4 mb-6 p-3 md:p-4 bg-white/5 rounded-xl md:rounded-2xl border border-white/5 backdrop-blur-sm"
          >
            <div className="text-center border-r border-white/10">
              <span className="block text-lg md:text-xl font-black text-white">10k+</span>
              <span className="text-[10px] md:text-xs text-zinc-400 uppercase tracking-widest">Movies</span>
            </div>
            <div className="text-center border-r border-white/10">
              <span className="block text-lg md:text-xl font-black text-deadpool-red">AI</span>
              <span className="text-[10px] md:text-xs text-zinc-400 uppercase tracking-widest">Curated</span>
            </div>
            <div className="text-center">
              <span className="block text-lg md:text-xl font-black text-white">24/7</span>
              <span className="text-[10px] md:text-xs text-zinc-400 uppercase tracking-widest">Access</span>
            </div>
          </motion.div>

          <motion.button
            variants={fadeIn}
            whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(225, 29, 72, 0.4)" }}
            whileTap={{ scale: 0.98 }}
            onClick={handleStart}
            disabled={selectedGenres.length !== 3 || loading}
            className="w-full max-w-md py-4 bg-gradient-to-r from-deadpool-red to-deadpool-crimson rounded-2xl font-bold text-xl uppercase tracking-widest text-white shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full hover:translate-y-0 transition-transform duration-500 rounded-2xl" />
            <span className="relative z-10 flex items-center justify-center gap-3">
              {loading ? (
                <>Initializing <span className="w-5 h-5 border-2 border-white/60 border-t-white rounded-full animate-spin" /></>
              ) : (
                "Begin Discovery"
              )}
            </span>
          </motion.button>

          <AnimatePresence>
            {selectedGenres.length !== 3 && selectedGenres.length > 0 && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-deadpool-red mt-6 text-sm font-medium tracking-wide"
              >
                Please select exactly 3 genres
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </main >
    );
  }


  // Render: 3. Main Swipe Interface (Movie Card)
  if (page === 'swipe') {
    return (
      <main className="min-h-screen premium-bg text-white overflow-hidden relative">
        <MinimalBackground />

        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-deadpool-crimson/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-deadpool-red/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />


        <motion.header
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="fixed top-0 left-0 right-0 z-50 px-4 md:px-6 py-3 md:py-4"
        >
          <div className="relative max-w-7xl mx-auto">
            {/* Glassmorphic Container */}
            <div className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-xl md:rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden">
              {/* Animated gradient line on top */}
              <motion.div
                className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-deadpool-red to-transparent"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
                style={{ backgroundSize: '200% 100%' }}
              />

              {/* Content */}
              <div className="flex items-center justify-between px-3 md:px-6 py-2 md:py-3">
                {/* Left: Restart Button */}
                <motion.button
                  whileHover={{ scale: 1.05, x: -3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    localStorage.removeItem('moviqo_user_id');
                    setSelectedGenres([]);
                    setUserId(null);
                    setPage('genres');
                  }}
                  className="group relative px-2 md:px-4 py-1.5 md:py-2 text-zinc-400 text-[10px] md:text-xs font-semibold tracking-widest uppercase transition-all duration-300 hover:text-white"
                >
                  <div className="absolute inset-0 bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-r from-deadpool-red/20 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="relative flex items-center gap-1 md:gap-2">
                    <svg className="w-2.5 h-2.5 md:w-3 md:h-3 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span className="hidden sm:inline">Restart</span>
                  </span>
                </motion.button>

                {/* Center: Logo */}
                <motion.h1
                  whileHover={{ scale: 1.08 }}
                  className="relative text-lg md:text-2xl font-black tracking-tighter cursor-default"
                >
                  <span className="bg-gradient-to-r from-deadpool-red via-red-500 to-deadpool-crimson bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(220,38,38,0.5)]">
                    MOVIQO
                  </span>
                  {/* Pulsing glow effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-deadpool-red to-deadpool-crimson blur-xl -z-10"
                    animate={{
                      opacity: [0.15, 0.25, 0.15],
                      scale: [1, 1.05, 1]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </motion.h1>

                {/* Right: History Button */}
                <motion.button
                  whileHover={{ scale: 1.05, x: 3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToHistory}
                  className="group relative px-2 md:px-4 py-1.5 md:py-2 text-zinc-400 text-[10px] md:text-xs font-semibold tracking-widest uppercase transition-all duration-300 hover:text-white"
                >
                  <div className="absolute inset-0 bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-l from-deadpool-crimson/20 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="relative flex items-center gap-1 md:gap-2">
                    <span className="hidden sm:inline">History</span>
                    <svg className="w-2.5 h-2.5 md:w-3 md:h-3 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                </motion.button>
              </div>

              {/* Bottom glow effect */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-1/2 h-4 bg-gradient-to-b from-deadpool-red/10 to-transparent blur-xl" />
            </div>
          </div>
        </motion.header>


        {/* Mobile & Desktop Layout */}
        <div className="pt-20 md:pt-32 pb-32 md:pb-20 px-4 flex justify-center items-start md:items-center min-h-screen md:h-screen gap-6 relative z-10">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-6 mt-20 md:mt-0"
              >
                <div className="w-16 h-16 border-4 border-deadpool-red/30 border-t-deadpool-red rounded-full animate-spin shadow-[0_0_30px_rgba(210,31,60,0.4)]" />
                <p className="text-zinc-400 animate-pulse tracking-widest uppercase text-xs">Curating Cinema...</p>
              </motion.div>
            ) : currentMovie ? (
              <MobileDesktopSwipeLayout currentMovie={currentMovie} />
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-zinc-500 mt-20 md:mt-0">
                <p className="text-xl mb-4">You have reviewed all available movies.</p>
                <button onClick={() => setPage('genres')} className="text-deadpool-red hover:text-deadpool-glow underline">Start New Session</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>


        {/* Desktop Action Buttons (hidden on mobile) */}
        <AnimatePresence>
          {!loading && currentMovie && (
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="hidden md:block fixed bottom-4 left-0 right-0 z-50 pointer-events-none"
            >
              <div className="max-w-xs mx-auto flex justify-center items-center gap-6 bg-black/60 backdrop-blur-2xl p-3 rounded-[2rem] border border-white/10 shadow-xl pointer-events-auto">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleSwipe('dislike')}
                  className="w-12 h-12 rounded-full bg-[#1a1a1a] border border-white/5 flex items-center justify-center group shadow-md"
                >
                  <svg className="w-6 h-6 text-zinc-600 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
                  whileTap={{ scale: 0.9 }}
                  onClick={goToHistory}
                  className="w-8 h-8 rounded-full bg-transparent border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
                  title="View History"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleSwipe('like')}
                  className="w-12 h-12 rounded-full bg-[#1a1a1a] border border-white/5 flex items-center justify-center group shadow-md"
                >
                  <svg className="w-6 h-6 text-zinc-600 group-hover:text-deadpool-red transition-colors" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    );
  }

  // Mobile & Desktop Swipe Layout Component
  function MobileDesktopSwipeLayout({ currentMovie }: { currentMovie: any }) {
    const [synopsisExpanded, setSynopsisExpanded] = useState(false);

    return (
      <>
        {/* Mobile Layout (< 768px) */}
        <motion.div
          key="content-mobile"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={staggerContainer}
          className="md:hidden flex flex-col gap-4 max-w-md w-full mx-auto"
        >
          {/* Large Poster */}
          <motion.div
            variants={cardVariant}
            className="w-full max-w-[280px] mx-auto"
          >
            <div className="w-full bg-deadpool-charcoal rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              <div className="aspect-[2/3] relative overflow-hidden">
                <img
                  src={getPosterUrl(currentMovie.poster_path)}
                  alt={currentMovie.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </div>
            </div>
          </motion.div>

          {/* Title */}
          <motion.h2
            variants={fadeIn}
            className="text-2xl font-black text-center leading-tight tracking-tight px-2"
          >
            {currentMovie.title}
          </motion.h2>

          {/* Compact Metadata Row */}
          <motion.div
            variants={fadeIn}
            className="flex items-center justify-center gap-4 text-sm text-zinc-400 px-4"
          >
            <div className="flex items-center gap-1">
              <span className="text-yellow-500 text-base">★</span>
              <span className="font-medium text-white">{currentMovie.vote_average ?? 'N/A'}</span>
            </div>
            <span className="text-zinc-600">•</span>
            <span>{currentMovie.release_date?.split('-')[0] || 'N/A'}</span>
            {currentMovie.runtime && (
              <>
                <span className="text-zinc-600">•</span>
                <span>{Math.floor(currentMovie.runtime / 60)}h {currentMovie.runtime % 60}m</span>
              </>
            )}
          </motion.div>

          {/* Genres (single row, scrollable) */}
          <motion.div
            variants={fadeIn}
            className="flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-hide"
          >
            {JSON.parse(currentMovie.genres.replace(/'/g, '"')).map((g: string) => (
              <span
                key={g}
                className="px-3 py-1 bg-white/5 text-zinc-300 rounded-full text-xs border border-white/10 whitespace-nowrap flex-shrink-0"
              >
                {g}
              </span>
            ))}
          </motion.div>

          {/* Large Action Buttons */}
          <motion.div
            variants={fadeIn}
            className="flex items-center justify-center gap-6 py-6"
          >
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => handleSwipe('dislike')}
              className="w-16 h-16 rounded-full bg-zinc-900/80 border-2 border-white/10 flex items-center justify-center shadow-lg active:shadow-xl"
            >
              <svg className="w-7 h-7 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={goToHistory}
              className="w-14 h-14 rounded-full bg-zinc-900/60 border border-white/10 flex items-center justify-center shadow-md"
            >
              <svg className="w-6 h-6 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => handleSwipe('like')}
              className="w-16 h-16 rounded-full bg-deadpool-red/20 border-2 border-deadpool-red/40 flex items-center justify-center shadow-lg shadow-deadpool-red/20 active:shadow-xl"
            >
              <svg className="w-7 h-7 text-deadpool-red" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </motion.button>
          </motion.div>

          {/* Collapsible Synopsis */}
          <motion.div
            variants={fadeIn}
            className="glass-panel rounded-2xl p-4 mx-2"
          >
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <span className="bg-gradient-to-r from-deadpool-red to-deadpool-crimson w-1 h-4 rounded-full"></span>
              Synopsis
            </h3>
            <p className={`text-zinc-300 text-sm leading-relaxed ${synopsisExpanded ? '' : 'line-clamp-2'}`}>
              {currentMovie.overview}
            </p>
            {currentMovie.overview && currentMovie.overview.length > 100 && (
              <button
                onClick={() => setSynopsisExpanded(!synopsisExpanded)}
                className="text-deadpool-red text-xs font-semibold mt-2 hover:text-deadpool-crimson transition-colors"
              >
                {synopsisExpanded ? 'Show Less' : 'Read More'}
              </button>
            )}
          </motion.div>

          {/* AI Match & IMDb */}
          <motion.div
            variants={fadeIn}
            className="space-y-3 px-2 pb-4"
          >
            <div className="flex justify-between items-center px-2">
              <ConfidenceMeter percentage={calculateConfidence(currentMovie.hybrid_score)} />
              <span className="text-[9px] uppercase text-zinc-500 tracking-widest">AI Match</span>
            </div>
            <motion.a
              whileTap={{ scale: 0.98 }}
              href={`https://www.imdb.com/title/${(currentMovie as any).imdb_id}`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 bg-[#f5c518] hover:bg-[#e2b616] text-black font-extrabold text-sm rounded-xl transition-colors shadow-lg"
            >
              <span>View on IMDb</span>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 3h7v7h-2V6.41L12.41 13 11 11.59 17.59 5H14V3zM5 5h7v2H7v10h5v2H5V5z" /></svg>
            </motion.a>
          </motion.div>
        </motion.div>

        {/* Desktop Layout (≥ 768px) - UNCHANGED */}
        <motion.div
          key="content-desktop"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={staggerContainer}
          className="hidden md:flex flex-row gap-8 max-w-5xl w-full items-start"
        >
          <motion.div
            variants={cardVariant}
            className="flex flex-col gap-3 max-w-[310px] w-full flex-shrink-0"
          >
            <motion.div
              whileHover={{ y: -5, rotate: 1, transition: { type: "spring", stiffness: 300 } }}
              className="w-full bg-deadpool-charcoal rounded-[1.5rem] overflow-hidden border border-white/10 shadow-xl relative group"
            >
              <div className="aspect-[2/3] relative overflow-hidden">
                <motion.img
                  src={getPosterUrl(currentMovie.poster_path)}
                  alt={currentMovie.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />

                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <motion.div className="flex flex-wrap gap-2 mb-2">
                    {JSON.parse(currentMovie.genres.replace(/'/g, '"')).map((g: string) => (
                      <span key={g} className="px-3 py-1 bg-white/10 text-white/90 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md border border-white/10">
                        {g}
                      </span>
                    ))}
                  </motion.div>

                  <h2 className="text-3xl font-black mt-2 leading-none tracking-tight mb-2 drop-shadow-xl">{currentMovie.title}</h2>
                </div>
              </div>
            </motion.div>
            <ContextStrip
              date={currentMovie.release_date || 'Unknown'}
              runtime={currentMovie.runtime ? `${Math.floor(currentMovie.runtime / 60)}h ${currentMovie.runtime % 60}m` : undefined}
              revenue={currentMovie.revenue && currentMovie.revenue > 0 ? `$${(currentMovie.revenue / 1000000).toFixed(1)}M` : undefined}
            />
          </motion.div>

          <motion.div
            variants={fadeIn}
            className="flex-1 w-full glass-panel rounded-[1.5rem] p-5 h-full min-h-[300px] flex flex-col shadow-xl"
          >
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
              <span className="bg-gradient-to-r from-deadpool-red to-deadpool-crimson w-1.5 h-6 rounded-full"></span>
              Synopsis
            </h3>

            <div className="space-y-4 flex-1">
              <div>
                <p className="text-zinc-300 leading-relaxed text-sm font-light tracking-wide">
                  {currentMovie.overview}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-6 border-y border-white/5">
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Released</h4>
                  <p className="text-white text-base font-medium">{currentMovie.release_date || 'Unknown'}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Rating</h4>
                  <div className="flex items-center gap-1.5">
                    <span className="text-yellow-500 text-sm">★</span>
                    <span className="text-white text-base font-medium">{currentMovie.vote_average ?? 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Genres</h4>
                <div className="flex flex-wrap gap-2">
                  {JSON.parse(currentMovie.genres.replace(/'/g, '"')).map((g: string) => (
                    <span key={g} className="px-3 py-1.5 bg-white/5 text-zinc-300 rounded-lg text-xs border border-white/5 hover:bg-white/10 transition-colors cursor-default">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5 space-y-4">
              <div className="flex justify-between items-end">
                <ConfidenceMeter percentage={calculateConfidence(currentMovie.hybrid_score)} />
                <span className="text-[10px] uppercase text-zinc-500 tracking-widest">AI Match Score</span>
              </div>

              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href={`https://www.imdb.com/title/${(currentMovie as any).imdb_id}`}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#f5c518] hover:bg-[#e2b616] text-black font-extrabold text-sm rounded-lg transition-colors shadow-lg shadow-yellow-500/20"
              >
                <span>IMDb</span>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 3h7v7h-2V6.41L12.41 13 11 11.59 17.59 5H14V3zM5 5h7v2H7v10h5v2H5V5z" /></svg>
              </motion.a>
            </div>
          </motion.div>
        </motion.div>
      </>
    );
  }



  // Render: 4. History View
  return (
    <main className="min-h-screen premium-bg text-white overflow-hidden relative">
      <MinimalBackground />

      {/* Ambient glow effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-deadpool-crimson/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-deadpool-red/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />

      {/* Modern Navbar */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="fixed top-0 left-0 right-0 z-50 px-6 py-3"
      >
        <div className="relative max-w-7xl mx-auto">
          <div className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl px-6 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
            {/* Animated gradient line on top */}
            <motion.div
              className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-deadpool-red to-transparent rounded-t-2xl"
              animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear"
              }}
              style={{ backgroundSize: '200% 100%' }}
            />

            <div className="flex justify-between items-center">
              {/* Left: Back Button */}
              <motion.button
                whileHover={{ scale: 1.05, x: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setPage('swipe')}
                className="group relative px-4 py-2 text-zinc-400 text-xs font-semibold tracking-widest uppercase transition-all duration-300 hover:text-white"
              >
                <div className="absolute inset-0 bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute inset-0 bg-gradient-to-r from-deadpool-red/20 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="relative flex items-center gap-2">
                  <svg className="w-3 h-3 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </span>
              </motion.button>

              {/* Center: Logo */}
              <motion.h1
                whileHover={{ scale: 1.08 }}
                className="relative text-2xl font-black tracking-tighter cursor-default"
              >
                <span className="bg-gradient-to-r from-deadpool-red via-red-500 to-deadpool-crimson bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(220,38,38,0.5)]">
                  MOVIQO
                </span>
                {/* Pulsing glow effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-deadpool-red to-deadpool-crimson blur-xl -z-10"
                  animate={{
                    opacity: [0.15, 0.25, 0.15],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </motion.h1>

              {/* Right: History Label */}
              <div className="px-4 py-2 text-xs font-semibold tracking-widest uppercase text-white/60">
                <span className="flex items-center gap-2">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  History
                </span>
              </div>
            </div>

            {/* Bottom glow effect */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-1/2 h-4 bg-gradient-to-b from-deadpool-red/10 to-transparent blur-xl" />
          </div>
        </div>
      </motion.header>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="relative z-10 pt-24 pb-10 px-6 max-w-5xl mx-auto"
      >
        {history.length === 0 ? (
          <motion.div
            variants={fadeIn}
            className="text-center py-32"
          >
            <div className="glass-panel rounded-2xl p-8 max-w-sm mx-auto border border-white/10">
              <svg className="w-12 h-12 mx-auto mb-3 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-base text-zinc-400 mb-1">No history found.</p>
              <p className="text-xs text-zinc-600">Start swiping to build your movie history!</p>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Stats Header */}
            <motion.div
              variants={fadeIn}
              className="mb-6 grid grid-cols-3 gap-3 max-w-xl mx-auto"
            >
              <div className="glass-panel rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-black text-white mb-0.5">{history.length}</div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Total</div>
              </div>
              <div className="glass-panel rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-black text-deadpool-red mb-0.5">
                  {history.filter(h => h.action === 'like').length}
                </div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Liked</div>
              </div>
              <div className="glass-panel rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-black text-zinc-400 mb-0.5">
                  {history.filter(h => h.action === 'dislike').length}
                </div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Passed</div>
              </div>
            </motion.div>

            {/* History List */}
            <div className="space-y-3">
              {history.slice().reverse().map((item, i) => (
                <motion.div
                  key={i}
                  variants={fadeIn}
                  whileHover={{ opacity: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="group relative glass-panel rounded-xl border border-white/10 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-deadpool-red/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div className="relative flex items-center gap-4 p-4">
                    {/* Movie Poster */}
                    <div className="relative w-20 h-28 flex-shrink-0 rounded-lg overflow-hidden shadow-xl bg-black/50 ring-1 ring-white/10">

                      {item.poster_path ? (
                        <>
                          <img
                            src={getPosterUrl(item.poster_path)}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-zinc-600">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Movie Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black text-lg text-white truncate mb-1.5 group-hover:text-deadpool-red transition-colors">
                        {item.title}
                      </h3>

                      {/* Genres */}
                      {item.genres && item.genres.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {item.genres.slice(0, 3).map((genre: string, idx: number) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-white/5 text-zinc-400 rounded text-[10px] border border-white/5 font-medium"
                            >
                              {genre}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Timestamp */}
                      <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    {/* Action Badge */}
                    <div className="flex-shrink-0">
                      <span
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider shadow-md transition-all ${item.action === 'like'
                          ? 'bg-deadpool-red/20 text-deadpool-red border border-deadpool-red/30 shadow-deadpool-red/20'
                          : 'bg-white/5 text-zinc-500 border border-white/10'
                          }`}
                      >
                        {item.action === 'like' ? (
                          <>
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                            Liked
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Passed
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </main>
  );
}
