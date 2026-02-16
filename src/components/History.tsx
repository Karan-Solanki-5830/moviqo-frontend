"use client";

import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown, Film, Clock, Trash2, ExternalLink } from 'lucide-react';

interface HistoryItem {
  id?: number;
  title: string;
  action: "like" | "dislike";
  timestamp?: string;
  poster_path?: string;
  movie_index?: number;
  genres?: string;
  vote_average?: number;
  imdb_id?: string;
}

interface HistoryProps {
  items: HistoryItem[];
  onClear?: () => void;
}

export default function History({ items, onClear }: HistoryProps) {
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-24 h-24 rounded-full bg-zinc-800/50 flex items-center justify-center mx-auto mb-6">
            <Clock className="w-12 h-12 text-zinc-600" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No History Yet</h2>
          <p className="text-zinc-500 max-w-sm">
            Start swiping movies to build your watch history. Your liked and disliked movies will appear here.
          </p>
        </motion.div>
      </div>
    );
  }

  const likedMovies = items.filter(item => item.action === 'like');
  const dislikedMovies = items.filter(item => item.action === 'dislike');

  const getPosterUrl = (item: HistoryItem) => {
    if (item.poster_path && item.poster_path !== 'nan') {
      return `https://image.tmdb.org/t/p/w185/${item.poster_path}`;
    }
    return `https://picsum.photos/seed/${item.movie_index || item.title}/200/300`;
  };

  return (
    <div className="min-h-screen bg-deadpool-black relative">

      <div className="absolute inset-0 bg-gradient-to-br from-deadpool-black via-deadpool-charcoal to-deadpool-black" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-deadpool-red/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-deadpool-red/5 rounded-full blur-[150px]" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 lg:py-12">

        <motion.div
          className="flex items-center justify-between mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Watch History</h1>
            <p className="text-deadpool-muted">
              {items.length} movies reviewed | {likedMovies.length} liked | {dislikedMovies.length} passed
            </p>
          </div>
          {onClear && (
            <button
              onClick={onClear}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card border border-zinc-700/50 text-zinc-400 hover:text-deadpool-glow hover:border-deadpool-red/30 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Clear History</span>
            </button>
          )}
        </motion.div>


        <motion.div
          className="grid grid-cols-3 gap-4 mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3">
              <Film className="w-6 h-6 text-zinc-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{items.length}</div>
            <div className="text-zinc-500 text-sm">Total Reviewed</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center border-deadpool-red/20">
            <div className="w-12 h-12 rounded-full bg-deadpool-red/20 flex items-center justify-center mx-auto mb-3">
              <ThumbsUp className="w-6 h-6 text-deadpool-red" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{likedMovies.length}</div>
            <div className="text-zinc-500 text-sm">Liked</div>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3">
              <ThumbsDown className="w-6 h-6 text-zinc-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{dislikedMovies.length}</div>
            <div className="text-zinc-500 text-sm">Passed</div>
          </div>
        </motion.div>


        {likedMovies.length > 0 && (
          <motion.div
            className="mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-deadpool-red/20 flex items-center justify-center">
                <ThumbsUp className="w-5 h-5 text-deadpool-red" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Liked Movies</h2>
                <p className="text-zinc-500 text-sm">{likedMovies.length} movies you loved</p>
              </div>
            </div>

            <div className="space-y-3">
              {likedMovies.map((item, idx) => (
                <motion.div
                  key={item.id || idx}
                  className="glass-card glass-card-hover rounded-2xl p-4 flex items-center gap-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + idx * 0.05 }}
                >

                  <div className="relative flex-shrink-0">
                    <img
                      src={getPosterUrl(item)}
                      alt={item.title}
                      className="w-16 h-24 object-cover rounded-xl"
                      onError={(e) => {
                        e.currentTarget.src = `https://picsum.photos/seed/${item.title}/200/300`;
                      }}
                    />

                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-deadpool-red flex items-center justify-center">
                      <ThumbsUp className="w-3 h-3 text-white" />
                    </div>
                  </div>


                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold text-lg truncate">{item.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      {item.genres && (
                        <span className="text-zinc-500 text-sm truncate">
                          {item.genres.split(',')[0]?.trim().replace(/['"]/g, '')}
                        </span>
                      )}
                      {item.vote_average && (
                        <span className="flex items-center gap-1 text-yellow-500 text-sm">
                          <span className="font-semibold">{item.vote_average.toFixed(1)}</span>
                        </span>
                      )}
                    </div>
                    {item.timestamp && (
                      <span className="text-zinc-600 text-xs mt-2 block">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    )}
                  </div>


                  {item.imdb_id && (
                    <a
                      href={`https://www.imdb.com/title/${item.imdb_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 w-10 h-10 rounded-xl bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 flex items-center justify-center transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}


        {dislikedMovies.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                <ThumbsDown className="w-5 h-5 text-zinc-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Passed Movies</h2>
                <p className="text-zinc-500 text-sm">{dislikedMovies.length} movies you skipped</p>
              </div>
            </div>

            <div className="space-y-3">
              {dislikedMovies.map((item, idx) => (
                <motion.div
                  key={item.id || idx}
                  className="glass-card rounded-2xl p-4 flex items-center gap-4 opacity-60 hover:opacity-100 transition-opacity"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 0.6, x: 0 }}
                  transition={{ delay: 0.3 + idx * 0.05 }}
                >

                  <div className="relative flex-shrink-0">
                    <img
                      src={getPosterUrl(item)}
                      alt={item.title}
                      className="w-16 h-24 object-cover rounded-xl grayscale"
                      onError={(e) => {
                        e.currentTarget.src = `https://picsum.photos/seed/${item.title}/200/300`;
                      }}
                    />
                  </div>


                  <div className="flex-1 min-w-0">
                    <h3 className="text-zinc-300 font-semibold text-lg truncate">{item.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      {item.genres && (
                        <span className="text-zinc-600 text-sm truncate">
                          {item.genres.split(',')[0]?.trim().replace(/['"]/g, '')}
                        </span>
                      )}
                    </div>
                    {item.timestamp && (
                      <span className="text-zinc-700 text-xs mt-2 block">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
