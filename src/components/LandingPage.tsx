'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MinimalBackground from './MinimalBackground';

interface LandingPageProps {
    onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
    const [showAbout, setShowAbout] = useState(false);


    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3
            }
        },
        exit: {
            opacity: 0,
            y: -50,
            transition: { duration: 0.5 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <main className="min-h-screen premium-bg text-white relative overflow-hidden flex flex-col items-center justify-center p-6">
            <MinimalBackground />


            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="max-w-5xl w-full z-10 relative flex flex-col items-center text-center"
            >

                <motion.h1
                    variants={itemVariants}
                    className="text-7xl md:text-9xl font-black mb-2 tracking-tighter bg-gradient-to-r from-deadpool-red via-red-500 to-white bg-clip-text text-transparent drop-shadow-[0_0_50px_rgba(220,38,38,0.5)]"
                >
                    MOVIQO
                </motion.h1>


                <motion.p
                    variants={itemVariants}
                    className="text-xl md:text-2xl text-zinc-300 font-light tracking-widest uppercase mb-12 max-w-2xl"
                >
                    Your Personal AI Movie <span className="text-deadpool-red font-bold">Wingman</span>
                </motion.p>


                <motion.div
                    variants={itemVariants}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 w-full max-w-4xl"
                >
                    {[
                        { title: 'Pulse Check', desc: 'Select genres that match your current vibe.', icon: '🎭' },
                        { title: 'Swipe Right', desc: 'Tinder-style discovery. Left for no, Right for yes.', icon: '🔥' },
                        { title: 'Perfect Match', desc: 'AI-powered recommendations tailored just for you.', icon: '🤖' },
                    ].map((feature, idx) => (
                        <div key={idx} className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-deadpool-red/50 transition-all duration-300 group">
                            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{feature.icon}</div>
                            <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                            <p className="text-zinc-400 text-sm">{feature.desc}</p>
                        </div>
                    ))}
                </motion.div>


                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-6 items-center">
                    <button
                        onClick={onStart}
                        className="px-12 py-4 bg-deadpool-red text-white text-xl font-black uppercase tracking-widest rounded-full hover:bg-red-700 transition-all duration-300 shadow-[0_0_30px_rgba(220,38,38,0.4)] hover:shadow-[0_0_50px_rgba(220,38,38,0.6)] hover:scale-105 active:scale-95"
                    >
                        Start Swiping
                    </button>

                    <button
                        onClick={() => setShowAbout(true)}
                        className="px-8 py-3 bg-transparent border border-white/20 text-zinc-300 font-semibold uppercase tracking-wider rounded-full hover:bg-white/5 hover:border-white/40 transition-all duration-300 hover:text-white"
                    >
                        About the Site
                    </button>
                </motion.div>


                <motion.div variants={itemVariants} className="mt-24 text-zinc-500 text-xs tracking-widest uppercase">
                    <p>Powered by Advanced AI &bull; Version 2.0 &bull; Breaking the Fourth Wall</p>
                </motion.div>
            </motion.div>


            <AnimatePresence>
                {showAbout && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                        onClick={() => setShowAbout(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-[#1a1a1a] border border-deadpool-red/30 p-8 rounded-3xl max-w-2xl w-full shadow-2xl relative overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-deadpool-red to-black" />

                            <h2 className="text-4xl font-black text-white mb-6 uppercase tracking-tighter">Under the Hood</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <div>
                                    <h3 className="text-deadpool-red font-bold uppercase tracking-widest mb-4 border-b border-white/10 pb-2">Frontend Stack</h3>
                                    <ul className="space-y-3 text-zinc-300">
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-blue-500 rounded-full" /> Next.js 14 (App Router)
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-cyan-400 rounded-full" /> React & TypeScript
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-teal-400 rounded-full" /> Tailwind CSS
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-purple-500 rounded-full" /> Framer Motion (Animations)
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-deadpool-red font-bold uppercase tracking-widest mb-4 border-b border-white/10 pb-2">Backend & AI</h3>
                                    <ul className="space-y-3 text-zinc-300">
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-yellow-400 rounded-full" /> Python (Flask API)
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-orange-500 rounded-full" /> Scikit-learn (ML Models)
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-green-500 rounded-full" /> TMDB API (Real-time Data)
                                        </li>
                                        <li className="flex items-center gap-3">
                                            <span className="w-2 h-2 bg-blue-300 rounded-full" /> Pandas & NumPy
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="text-center pt-6 border-t border-white/10">
                                <p className="text-zinc-400 italic">"Maximum Effort. Maximum Movies."</p>
                                <button
                                    onClick={() => setShowAbout(false)}
                                    className="mt-6 text-white hover:text-deadpool-red transition-colors text-sm uppercase font-bold tracking-widest"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
}
